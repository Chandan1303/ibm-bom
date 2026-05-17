/**
 * AI Adapter
 * Primary:  IBM watsonx.ai (IBM Bob) — IAM token auth, Granite / Llama models
 * Fallback: Groq                     — free, OpenAI-compatible, fast
 */

const https = require('https');

class IBMBobAdapter {

  // ── Config getters (always fresh from env) ────────────────────────────────

  get provider()       { return (process.env.AI_PROVIDER      || 'groq').toLowerCase(); }

  // IBM watsonx.ai
  get ibmApiKey()      { return process.env.IBM_BOB_API_KEY   || ''; }
  get ibmProjectId()   { return process.env.IBM_BOB_PROJECT_ID || ''; }
  get ibmRegion()      { return process.env.IBM_BOB_REGION    || 'us-south'; }
  get ibmModel()       { return process.env.IBM_BOB_MODEL     || 'ibm/granite-3-3-8b-instruct'; }
  get ibmBaseUrl()     { return `https://${this.ibmRegion}.ml.cloud.ibm.com`; }

  // Groq
  get groqKey()        { return process.env.GROQ_API_KEY      || ''; }
  get groqModel()      { return process.env.GROQ_MODEL        || 'llama-3.3-70b-versatile'; }

  // IAM token cache
  _iamToken     = null;
  _iamExpiresAt = 0;

  // ── HTTP helper ───────────────────────────────────────────────────────────

  _request(options, body = null) {
    return new Promise((resolve, reject) => {
      const req = https.request(options, (res) => {
        let raw = '';
        res.on('data', c => (raw += c));
        res.on('end', () => {
          try {
            const parsed = JSON.parse(raw);
            if (res.statusCode >= 400) reject(new Error(`HTTP ${res.statusCode}: ${JSON.stringify(parsed)}`));
            else resolve(parsed);
          } catch {
            reject(new Error(`Bad response (${res.statusCode}): ${raw.slice(0, 300)}`));
          }
        });
      });
      req.on('error', reject);
      if (body) req.write(body);
      req.end();
    });
  }

  // ── IBM IAM token exchange ────────────────────────────────────────────────

  async _getIAMToken() {
    if (this._iamToken && Date.now() < this._iamExpiresAt - 300_000) {
      return this._iamToken;
    }
    const body = `grant_type=urn%3Aibm%3Aparams%3Aoauth%3Agrant-type%3Aapikey&apikey=${encodeURIComponent(this.ibmApiKey)}`;
    const data = await this._request({
      hostname: 'iam.cloud.ibm.com',
      path: '/identity/token',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      }
    }, body);
    this._iamToken     = data.access_token;
    this._iamExpiresAt = Date.now() + (data.expires_in || 3600) * 1000;
    return this._iamToken;
  }

  // ── IBM watsonx.ai call ───────────────────────────────────────────────────

  async _callIBM(systemPrompt, history, userMessage) {
    if (!this.ibmApiKey)    throw new Error('IBM_BOB_API_KEY not set');
    if (!this.ibmProjectId) throw new Error('IBM_BOB_PROJECT_ID not set — get it from dataplatform.cloud.ibm.com');

    const token = await this._getIAMToken();

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-10).map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: typeof m.content === 'string' ? m.content : (m.content?.[0]?.text || '')
      })),
      { role: 'user', content: userMessage }
    ];

    const payload = JSON.stringify({
      model_id:   this.ibmModel,
      project_id: this.ibmProjectId,
      messages,
      parameters: { max_new_tokens: 1500, temperature: 0.3 }
    });

    const url  = new URL(`${this.ibmBaseUrl}/ml/v1/text/chat?version=2024-05-31`);
    const data = await this._request({
      hostname: url.hostname,
      path:     url.pathname + url.search,
      method:   'POST',
      headers: {
        'Authorization':  `Bearer ${token}`,
        'Content-Type':   'application/json',
        'Accept':         'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    }, payload);

    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error('Empty response from IBM watsonx');
    return text;
  }

  // ── Groq call (fallback) ──────────────────────────────────────────────────

  async _callGroq(systemPrompt, history, userMessage) {
    if (!this.groqKey) throw new Error('GROQ_API_KEY not set');

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-10).map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: typeof m.content === 'string' ? m.content : (m.content?.[0]?.text || '')
      })),
      { role: 'user', content: userMessage }
    ];

    const payload = JSON.stringify({
      model: this.groqModel,
      messages,
      temperature: 0.3,
      max_tokens: 1500
    });

    const data = await this._request({
      hostname: 'api.groq.com',
      path:     '/openai/v1/chat/completions',
      method:   'POST',
      headers: {
        'Authorization':  `Bearer ${this.groqKey}`,
        'Content-Type':   'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    }, payload);

    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error('Empty response from Groq');
    return text;
  }

  // ── Dispatcher: IBM Bob first, Groq fallback ──────────────────────────────

  async _aiCall(systemPrompt, history, userMessage) {
    // Try IBM Bob if configured
    if (this.ibmApiKey && this.ibmProjectId) {
      try {
        const result = await this._callIBM(systemPrompt, history, userMessage);
        return { text: result, source: 'ibm-bob' };
      } catch (err) {
        console.warn(`IBM Bob failed (${err.message}), falling back to Groq`);
      }
    }

    // Groq fallback
    if (this.groqKey) {
      const result = await this._callGroq(systemPrompt, history, userMessage);
      return { text: result, source: 'groq' };
    }

    throw new Error('No AI provider available. Set IBM_BOB_PROJECT_ID or GROQ_API_KEY in .env');
  }

  // ── Public: chat ──────────────────────────────────────────────────────────

  async chat(question, repoContext, history = [], fileContent = null, filePath = null) {
    const systemPrompt = this._buildRepoSystemPrompt(repoContext);
    try {
      const { text, source } = await this._aiCall(systemPrompt, history, question);
      return { answer: text, source };
    } catch (err) {
      console.error('AI chat error:', err.message);
      return {
        answer: this._localChat(question, repoContext, fileContent, filePath),
        source: 'local'
      };
    }
  }

  // ── Public: analyzeCodebase ───────────────────────────────────────────────

  async analyzeCodebase(context) {
    const prompt = `Analyze this repository. Respond with ONLY valid JSON, no markdown fences.

Repository: ${context.name}
Languages: ${context.technologies.languages.join(', ')}
Frameworks: ${context.technologies.frameworks.join(', ')}
Tools: ${context.technologies.tools.join(', ')}
Files: ${context.stats.totalFiles} | Dirs: ${context.stats.totalDirectories} | Size: ${(context.stats.totalSize / 1024).toFixed(1)} KB

Directories:
${context.structure.directories.slice(0, 20).join('\n')}

Key files:
${context.structure.files.slice(0, 15).map(f => f.path).join('\n')}

JSON schema:
{
  "architecture": "string",
  "workflows": [{"name":"string","steps":["string"]}],
  "recommendations": ["string"],
  "score": {
    "overall": 0-100,
    "breakdown": {"codeQuality":0-100,"documentation":0-100,"testing":0-100,"security":0-100,"maintainability":0-100},
    "grade": "A+|A|B+|B|C+|C|D|F"
  },
  "improvements": [{"priority":"high|medium|low","category":"string","title":"string","description":"string","effort":"easy|medium|hard"}],
  "strengths": ["string"],
  "summary": "string"
}`;

    try {
      const { text } = await this._aiCall(
        'You are an expert code analyst. Respond with valid JSON only, no markdown fences.',
        [], prompt
      );
      const clean  = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(clean);
      return {
        architecture:    parsed.architecture    || this._archSummary(context),
        workflows:       parsed.workflows       || this._workflows(context),
        technologies:    context.technologies,
        dependencies:    { analysis: 'See package files for full dependency list' },
        recommendations: parsed.recommendations || this._recommendations(context),
        score:           parsed.score           || this._localScore(context),
        improvements:    parsed.improvements    || this._localImprovements(context),
        strengths:       parsed.strengths       || [],
        summary:         parsed.summary         || this._archSummary(context)
      };
    } catch (err) {
      console.error('analyzeCodebase error:', err.message);
      return {
        architecture:    this._archSummary(context),
        workflows:       this._workflows(context),
        technologies:    context.technologies,
        dependencies:    { analysis: 'See package files for full dependency list' },
        recommendations: this._recommendations(context),
        score:           this._localScore(context),
        improvements:    this._localImprovements(context),
        strengths:       [],
        summary:         this._archSummary(context)
      };
    }
  }

  // ── Public: explainFile ───────────────────────────────────────────────────

  async explainFile(fileContext) {
    const { filePath, content } = fileContext;
    const prompt = `Explain this file. Respond with ONLY valid JSON, no markdown fences.

File: ${filePath}
\`\`\`
${content.slice(0, 3000)}
\`\`\`

JSON: {"purpose":"string","keyFunctions":[{"name":"string","description":"string"}],"dependencies":[{"name":"string","type":"string"}],"usage":"string","complexity":"Low|Medium|High"}`;

    try {
      const { text } = await this._aiCall('You are an expert code reviewer. Respond with valid JSON only.', [], prompt);
      const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(clean);
    } catch {
      return {
        purpose:      this._inferPurpose(filePath, content),
        keyFunctions: this._extractFunctions(content),
        dependencies: this._extractDeps(content),
        usage:        `import { ... } from './${filePath}';`,
        complexity:   this._complexity(content)
      };
    }
  }

  // ── Public: generateDocumentation ────────────────────────────────────────

  async generateDocumentation(repoContext) {
    const prompt = `Generate documentation. Respond with ONLY valid JSON, no markdown fences.

Name: ${repoContext.name}
Languages: ${repoContext.technologies.languages.join(', ')}
Frameworks: ${repoContext.technologies.frameworks.join(', ')}
Files: ${repoContext.stats.totalFiles} | Dirs: ${repoContext.stats.totalDirectories}

Directories: ${repoContext.structure.directories.slice(0, 15).join(', ')}
Key files: ${repoContext.structure.files.slice(0, 10).map(f => f.path).join(', ')}

JSON: {"readme":"markdown","setup":"markdown","architecture":"markdown","onboarding":"markdown"}`;

    try {
      const { text } = await this._aiCall('You are a technical writer. Respond with valid JSON only.', [], prompt);
      const clean  = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(clean);
      return {
        readme:       parsed.readme       || this._readme(repoContext),
        setup:        parsed.setup        || this._setup(repoContext),
        architecture: parsed.architecture || this._archDoc(repoContext),
        onboarding:   parsed.onboarding   || this._onboarding(repoContext),
        api:          `# API Docs\n\n*Run analysis to generate API documentation for ${repoContext.name}.*`
      };
    } catch {
      return {
        readme:       this._readme(repoContext),
        setup:        this._setup(repoContext),
        architecture: this._archDoc(repoContext),
        onboarding:   this._onboarding(repoContext),
        api:          `# API Docs\n\n*Run analysis to generate API documentation for ${repoContext.name}.*`
      };
    }
  }

  // ── System prompt ─────────────────────────────────────────────────────────

  _buildRepoSystemPrompt(repo) {
    if (!repo) return 'You are a helpful code assistant powered by IBM Bob.';
    const stack = [
      ...(repo.technologies?.languages  || []),
      ...(repo.technologies?.frameworks || []),
      ...(repo.technologies?.tools      || [])
    ].join(', ');
    const dirs  = (repo.structure?.directories || []).slice(0, 20).join(', ');
    const files = (repo.structure?.files || []).slice(0, 20).map(f => f.path).join(', ');
    return `You are IBM Bob, an expert AI code assistant for the "${repo.name}" repository.

Tech stack: ${stack}
Stats: ${repo.stats?.totalFiles || 0} files, ${repo.stats?.totalDirectories || 0} directories, ${((repo.stats?.totalSize || 0) / 1024).toFixed(1)} KB
Directories: ${dirs}
Key files: ${files}

Answer questions about this codebase clearly and concisely. Be specific to this repository's actual structure. Format responses with markdown.`;
  }

  // ── Smart local fallback ──────────────────────────────────────────────────

  _localChat(question, repo, fileContent = null, filePath = null) {
    const q     = question.toLowerCase();
    const name  = repo?.name || 'this repository';
    const langs = repo?.technologies?.languages?.join(', ') || 'unknown';
    const files = repo?.structure?.files || [];
    const dirs  = repo?.structure?.directories || [];
    const tools = repo?.technologies?.tools || [];
    const frameworks = repo?.technologies?.frameworks || [];

    if (fileContent && filePath) {
      const fileName = filePath.split('/').pop();
      const lines    = fileContent.split('\n');
      const imports  = lines.filter(l => /^(import |from |require\()/.test(l.trim())).slice(0, 8).map(l => l.trim());
      const defs     = lines.filter(l => /^(def |class |function |const |async function |export )/.test(l.trim())).slice(0, 10).map(l => l.trim().replace(/[:{(].*$/, '').trim());
      const comments = lines.filter(l => l.trim().startsWith('#') || l.trim().startsWith('//')).slice(0, 2).map(l => l.trim().replace(/^[#/]+\s*/, ''));
      let out = `**${fileName}** (${lines.length} lines)\n\n`;
      if (comments[0]) out += `**Purpose:** ${comments[0]}\n\n`;
      if (imports.length)  out += `**Imports:**\n${imports.map(i => `- \`${i}\``).join('\n')}\n\n`;
      if (defs.length)     out += `**Definitions:**\n${defs.map(d => `- \`${d}\``).join('\n')}\n\n`;
      out += `**Complexity:** ${this._complexity(fileContent)}`;
      return out.trim();
    }

    if (q.includes('architect') || q.includes('overview') || (q.includes('what') && (q.includes('do') || q.includes('is')))) {
      const topDirs = dirs.filter(d => !d.includes('/') && !d.includes('\\')).slice(0, 8);
      const entries = files.filter(f => ['main.py','app.py','index.js','server.js','main.go'].includes(f.name)).map(f => f.name);
      let out = `**${name}** — ${langs} project\n\n**Stats:** ${files.length} files · ${dirs.length} directories\n\n`;
      if (topDirs.length)  out += `**Structure:**\n${topDirs.map(d => `- \`${d}/\``).join('\n')}\n\n`;
      if (entries.length)  out += `**Entry points:** ${entries.map(e => `\`${e}\``).join(', ')}\n\n`;
      if (frameworks.length) out += `**Frameworks:** ${frameworks.join(', ')}\n\n`;
      if (tools.length)    out += `**Tools:** ${tools.join(', ')}`;
      return out.trim();
    }

    if (q.includes('start') || q.includes('run') || q.includes('install')) {
      const hasReq = files.some(f => f.name === 'requirements.txt');
      const hasPkg = files.some(f => f.name === 'package.json');
      const entryPy = files.find(f => ['main.py','app.py'].includes(f.name));
      const entryJs = files.find(f => ['index.js','server.js'].includes(f.name));
      let out = `**Getting started with ${name}:**\n\n`;
      if (hasReq) out += `\`\`\`bash\npip install -r requirements.txt\n\`\`\`\n\n`;
      else if (hasPkg) out += `\`\`\`bash\nnpm install\n\`\`\`\n\n`;
      if (entryPy) out += `\`\`\`bash\npython ${entryPy.name}\n\`\`\``;
      else if (entryJs) out += `\`\`\`bash\nnode ${entryJs.name}\n\`\`\``;
      return out.trim() || `Check the README for setup instructions.`;
    }

    if (q.includes('test')) {
      const testFiles = files.filter(f => f.name.includes('test') || f.name.includes('spec'));
      return testFiles.length > 0
        ? `**Tests in ${name}:**\n\n${testFiles.map(f => `- \`${f.path}\``).join('\n')}`
        : `No test files detected in **${name}**.`;
    }

    const keyFiles = files.slice(0, 6).map(f => `\`${f.name}\``).join(', ');
    return `**${name}** — ${langs}, ${files.length} files.\n\nKey files: ${keyFiles}\n\n💡 Set **IBM_BOB_PROJECT_ID** in \`backend/.env\` to enable full IBM Bob AI answers.\n\nTry: "Explain app.py", "What is the architecture?", "How do I get started?"`;
  }

  // ── Local score & improvements ────────────────────────────────────────────

  _localScore(ctx) {
    const f = ctx.structure.files;
    const hasReadme  = f.some(x => x.name === 'README.md');
    const hasGitignore = f.some(x => x.name === '.gitignore');
    const hasTests   = f.some(x => x.name.includes('test') || x.name.includes('spec'));
    const hasDocker  = f.some(x => x.name === 'Dockerfile');
    const hasEnvEx   = f.some(x => x.name === '.env.example');
    const hasLicense = f.some(x => x.name === 'LICENSE' || x.name === 'LICENSE.md');
    const hasCI      = f.some(x => x.path.includes('.github') || x.name.includes('workflow'));
    const hasLinter  = f.some(x => ['.eslintrc','.eslintrc.js','pylintrc','.flake8'].includes(x.name));
    const hasPkgLock = f.some(x => ['package-lock.json','yarn.lock','requirements.txt'].includes(x.name));

    const doc  = Math.min(100, (hasReadme?40:0)+(hasLicense?20:0)+(hasEnvEx?20:0)+(ctx.structure.directories.length>2?20:0));
    const test = Math.min(100, (hasTests?60:0)+(hasCI?40:0));
    const sec  = Math.min(100, (hasGitignore?30:0)+(hasEnvEx?30:0)+(!f.some(x=>x.name==='.env')?40:0));
    const maint= Math.min(100, (hasLinter?30:0)+(hasPkgLock?20:0)+(hasDocker?20:0)+(ctx.structure.directories.length>1?30:0));
    const qual = Math.min(100, 50+(hasLinter?20:0)+(hasTests?20:0)+(ctx.stats.totalFiles>1?10:0));

    const overall = Math.round((doc+test+sec+maint+qual)/5);
    const grade   = overall>=90?'A+':overall>=80?'A':overall>=70?'B+':overall>=60?'B':overall>=50?'C+':overall>=40?'C':overall>=30?'D':'F';
    return { overall, breakdown:{codeQuality:qual,documentation:doc,testing:test,security:sec,maintainability:maint}, grade };
  }

  _localImprovements(ctx) {
    const f = ctx.structure.files;
    const items = [];
    if (!f.some(x=>x.name==='README.md'))          items.push({priority:'high',  category:'Documentation',title:'Add a README.md',          description:'Document what the project does, how to install it, and how to use it.',effort:'easy'});
    if (!f.some(x=>x.name.includes('test')))        items.push({priority:'high',  category:'Testing',      title:'Add unit tests',            description:'No test files detected. Tests improve reliability and make refactoring safer.',effort:'medium'});
    if (!f.some(x=>x.name==='.gitignore'))          items.push({priority:'high',  category:'Security',     title:'Add a .gitignore',          description:'Prevent secrets and build artifacts from being committed.',effort:'easy'});
    if (!f.some(x=>x.name==='.env.example'))        items.push({priority:'medium',category:'Security',     title:'Add .env.example',          description:'Document required environment variables with placeholder values.',effort:'easy'});
    if (!f.some(x=>x.path.includes('.github')))     items.push({priority:'medium',category:'CI/CD',        title:'Set up CI/CD pipeline',     description:'Automate testing and deployment with GitHub Actions.',effort:'medium'});
    if (!f.some(x=>x.name==='LICENSE'||x.name==='LICENSE.md')) items.push({priority:'medium',category:'Legal','title':'Add a LICENSE file',description:'Without a license others cannot legally use your project.',effort:'easy'});
    if (!f.some(x=>['.eslintrc','.eslintrc.js','pylintrc','.flake8'].includes(x.name))) items.push({priority:'low',category:'Code Quality',title:'Add a linter',description:'Enforce consistent code style and catch common errors automatically.',effort:'easy'});
    return items.slice(0, 6);
  }

  // ── Static fallback helpers ───────────────────────────────────────────────

  _archSummary(ctx) {
    return `${ctx.technologies.languages.join(', ')} project — ${ctx.stats.totalFiles} files in ${ctx.stats.totalDirectories} directories (${(ctx.stats.totalSize/1024).toFixed(1)} KB).`;
  }

  _workflows(ctx) {
    const f = ctx.structure.files;
    const w = [];
    if (f.some(x=>x.name==='package.json')) w.push({name:'Development',steps:['npm install','npm run dev','npm test','npm run build']});
    if (f.some(x=>x.name==='Dockerfile'))   w.push({name:'Docker',     steps:['docker build','docker run','Deploy']});
    if (f.some(x=>x.name.includes('test'))) w.push({name:'Testing',    steps:['Write tests','Run suite','Check coverage']});
    return w;
  }

  _recommendations(ctx) {
    const recs = [];
    const f = ctx.structure.files;
    if (!f.some(x=>x.name==='README.md'))  recs.push('Add a README.md');
    if (!f.some(x=>x.name==='.gitignore')) recs.push('Add a .gitignore');
    if (ctx.stats.totalFiles>50 && !f.some(x=>x.name.includes('test'))) recs.push('Add tests');
    return recs;
  }

  _inferPurpose(filePath, content) {
    const name = filePath.split('/').pop();
    if (name==='package.json') return 'Node.js project configuration and dependency manifest';
    if (name==='README.md')    return 'Project documentation and overview';
    if (name.includes('test')) return 'Test file';
    if (name.includes('config')) return 'Configuration file';
    return `Part of the ${filePath.split('/')[0]} module`;
  }

  _extractFunctions(content) {
    const m = content.match(/(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:async\s*)?\()/g) || [];
    return m.slice(0,5).map(x=>({name:x.replace(/function\s+|const\s+|=.*$/g,'').trim(),description:'See source'}));
  }

  _extractDeps(content) {
    const i = content.match(/import\s+.*from\s+['"](.+)['"]/g) || [];
    const r = content.match(/require\(['"](.+)['"]\)/g) || [];
    return [...i,...r].slice(0,10).map(m=>({name:(m.match(/['"](.+)['"]/)|| [])[1]||m,type:'import'}));
  }

  _complexity(content) {
    const n = content.split('\n').length;
    return n<50?'Low':n<200?'Medium':'High';
  }

  _readme(ctx) {
    return `# ${ctx.name}\n\nBuilt with ${ctx.technologies.languages.join(', ')}.\n\n## Stats\n- Files: ${ctx.stats.totalFiles}\n- Size: ${(ctx.stats.totalSize/1024).toFixed(1)} KB\n\n*Generated by RepoMind AI powered by IBM Bob*`;
  }

  _setup(ctx) {
    let g = '# Setup\n\n';
    if (ctx.structure.files.some(f=>f.name==='package.json'))    g += '```bash\nnpm install\nnpm start\n```\n\n';
    if (ctx.technologies.languages.includes('Python'))            g += '```bash\npip install -r requirements.txt\npython main.py\n```\n\n';
    return g || '# Setup\n\nSee project documentation.';
  }

  _archDoc(ctx) {
    return `# Architecture\n\n${this._archSummary(ctx)}\n\n## Directories\n${ctx.structure.directories.slice(0,8).map(d=>`- ${d}`).join('\n')}`;
  }

  _onboarding(ctx) {
    return `# Onboarding\n\nWelcome to **${ctx.name}**!\n\n## Stack\n${ctx.technologies.languages.map(l=>`- ${l}`).join('\n')}\n\n## Key Files\n${ctx.structure.files.slice(0,5).map(f=>`- ${f.path}`).join('\n')}`;
  }
}

module.exports = new IBMBobAdapter();

// Made with Bob
