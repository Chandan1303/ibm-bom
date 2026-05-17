// Generate Mermaid diagrams from the uploaded repository's actual structure

/**
 * Sanitize a label for Mermaid (remove special chars, truncate)
 */
const sanitize = (str, maxLen = 28) => {
  if (!str) return 'Unknown';
  return str.replace(/[^a-zA-Z0-9 _\-./]/g, '').trim().slice(0, maxLen);
};

/**
 * Make a safe Mermaid node ID from a string
 */
const nodeId = (str) =>
  str.replace(/[^a-zA-Z0-9]/g, '_').replace(/^_+/, '').slice(0, 32) || 'node';

/**
 * Architecture diagram — shows the repo's folder/module structure as a hierarchy
 */
export const generateArchitectureDiagram = (analysis, repository) => {
  const dirs = repository?.structure?.directories || [];
  const files = repository?.structure?.files || [];

  if (dirs.length === 0 && files.length === 0) {
    return fallbackArchitecture(repository?.name || 'Repository');
  }

  // Build top-level directories (depth 1 only)
  const topDirs = dirs
    .filter(d => !d.includes('/') && !d.includes('\\'))
    .slice(0, 8);

  // If no top-level dirs, use unique parent dirs of files
  const effectiveDirs = topDirs.length > 0
    ? topDirs
    : [...new Set(files.map(f => f.directory).filter(d => d && d !== '.'))].slice(0, 8);

  const repoLabel = sanitize(repository?.name || 'Repository');
  let diagram = 'graph TD\n';
  diagram += `    ROOT["📦 ${repoLabel}"]\n`;

  if (effectiveDirs.length > 0) {
    effectiveDirs.forEach((dir, i) => {
      const id = `DIR${i}_${nodeId(dir)}`;
      const label = sanitize(dir);
      diagram += `    ROOT --> ${id}["📁 ${label}"]\n`;

      // Add files inside this dir (up to 3)
      const dirFiles = files
        .filter(f => f.directory === dir || f.directory === `./${dir}`)
        .slice(0, 3);
      dirFiles.forEach((f, fi) => {
        const fid = `FILE${i}_${fi}_${nodeId(f.name)}`;
        diagram += `    ${id} --> ${fid}["📄 ${sanitize(f.name)}"]\n`;
      });
    });
  } else {
    // Flat repo — just show files
    files.slice(0, 10).forEach((f, i) => {
      const id = `FILE${i}_${nodeId(f.name)}`;
      diagram += `    ROOT --> ${id}["📄 ${sanitize(f.name)}"]\n`;
    });
  }

  diagram += '    classDef root fill:#3b82f6,stroke:#2563eb,stroke-width:3px,color:#fff\n';
  diagram += '    classDef dir fill:#8b5cf6,stroke:#7c3aed,stroke-width:2px,color:#fff\n';
  diagram += '    classDef file fill:#1e293b,stroke:#475569,stroke-width:1px,color:#94a3b8\n';
  diagram += '    class ROOT root\n';

  const dirIds = effectiveDirs.map((_, i) => `DIR${i}_${nodeId(effectiveDirs[i])}`).join(',');
  if (dirIds) diagram += `    class ${dirIds} dir\n`;

  return diagram;
};

/**
 * System diagram — shows the tech stack of the uploaded repo
 */
export const generateSystemDiagram = (technologies, repository) => {
  const langs = technologies?.languages || [];
  const tools = technologies?.tools || [];
  const frameworks = technologies?.frameworks || [];
  const repoName = sanitize(repository?.name || 'Project');

  if (langs.length === 0 && tools.length === 0) {
    return fallbackSystem(repoName);
  }

  let diagram = 'graph TB\n';
  diagram += `    SYS["🏗️ ${repoName}"]\n`;

  if (langs.length > 0) {
    diagram += '    SYS --> LANG["💻 Languages"]\n';
    langs.slice(0, 5).forEach((l, i) => {
      diagram += `    LANG --> L${i}["${sanitize(l)}"]\n`;
    });
  }

  if (frameworks.length > 0) {
    diagram += '    SYS --> FW["⚙️ Frameworks"]\n';
    frameworks.slice(0, 4).forEach((f, i) => {
      diagram += `    FW --> F${i}["${sanitize(f)}"]\n`;
    });
  }

  if (tools.length > 0) {
    diagram += '    SYS --> TOOLS["🔧 Tools"]\n';
    tools.slice(0, 4).forEach((t, i) => {
      diagram += `    TOOLS --> T${i}["${sanitize(t)}"]\n`;
    });
  }

  diagram += '    classDef sys fill:#10b981,stroke:#059669,stroke-width:3px,color:#fff\n';
  diagram += '    classDef cat fill:#3b82f6,stroke:#2563eb,stroke-width:2px,color:#fff\n';
  diagram += '    classDef item fill:#8b5cf6,stroke:#7c3aed,stroke-width:2px,color:#fff\n';
  diagram += '    class SYS sys\n';
  diagram += '    class LANG,FW,TOOLS cat\n';

  return diagram;
};

/**
 * Data flow diagram — shows how data moves through the uploaded repo's layers
 * Inferred from directory names and file types
 */
export const generateDataFlowDiagram = (repository) => {
  const dirs = repository?.structure?.directories || [];
  const files = repository?.structure?.files || [];
  const allNames = [
    ...dirs.map(d => d.toLowerCase()),
    ...files.map(f => f.name.toLowerCase())
  ];

  // Detect common architectural layers
  const hasRoutes    = allNames.some(n => n.includes('route') || n.includes('router'));
  const hasCtrl      = allNames.some(n => n.includes('controller') || n.includes('ctrl'));
  const hasService   = allNames.some(n => n.includes('service'));
  const hasModel     = allNames.some(n => n.includes('model') || n.includes('schema') || n.includes('entity'));
  const hasDb        = allNames.some(n => n.includes('db') || n.includes('database') || n.includes('migration'));
  const hasMiddleware= allNames.some(n => n.includes('middleware'));
  const hasUtil      = allNames.some(n => n.includes('util') || n.includes('helper') || n.includes('lib'));
  const hasComponent = allNames.some(n => n.includes('component') || n.includes('view') || n.includes('page'));
  const hasStore     = allNames.some(n => n.includes('store') || n.includes('redux') || n.includes('context') || n.includes('state'));
  const hasApi       = allNames.some(n => n.includes('api'));
  const hasConfig    = allNames.some(n => n.includes('config'));

  let diagram = 'graph LR\n';

  // Build a flow based on what layers exist
  const nodes = [];

  if (hasComponent) nodes.push(['UI', '🖥️ UI / Views']);
  if (hasStore)     nodes.push(['STORE', '🗃️ State / Store']);
  if (hasApi)       nodes.push(['API', '🔌 API Layer']);
  if (hasRoutes)    nodes.push(['ROUTES', '🛣️ Routes']);
  if (hasMiddleware)nodes.push(['MW', '🔒 Middleware']);
  if (hasCtrl)      nodes.push(['CTRL', '🎮 Controllers']);
  if (hasService)   nodes.push(['SVC', '⚙️ Services']);
  if (hasUtil)      nodes.push(['UTIL', '🔧 Utils']);
  if (hasModel)     nodes.push(['MODEL', '📐 Models']);
  if (hasDb)        nodes.push(['DB', '🗄️ Database']);
  if (hasConfig)    nodes.push(['CFG', '⚙️ Config']);

  // Fallback if nothing detected
  if (nodes.length < 2) {
    const topDirs = [...new Set(
      dirs.filter(d => !d.includes('/') && !d.includes('\\')).slice(0, 6)
    )];
    topDirs.forEach(d => nodes.push([nodeId(d), `📁 ${sanitize(d)}`]));
  }

  nodes.forEach(([id, label]) => {
    diagram += `    ${id}["${label}"]\n`;
  });

  // Connect them in sequence
  for (let i = 0; i < nodes.length - 1; i++) {
    diagram += `    ${nodes[i][0]} --> ${nodes[i + 1][0]}\n`;
  }

  diagram += '    classDef ui fill:#ec4899,stroke:#db2777,stroke-width:2px,color:#fff\n';
  diagram += '    classDef logic fill:#3b82f6,stroke:#2563eb,stroke-width:2px,color:#fff\n';
  diagram += '    classDef data fill:#10b981,stroke:#059669,stroke-width:2px,color:#fff\n';

  const uiNodes = nodes.filter(([id]) => ['UI', 'STORE'].includes(id)).map(([id]) => id).join(',');
  const logicNodes = nodes.filter(([id]) => ['API', 'ROUTES', 'MW', 'CTRL', 'SVC', 'UTIL', 'CFG'].includes(id)).map(([id]) => id).join(',');
  const dataNodes = nodes.filter(([id]) => ['MODEL', 'DB'].includes(id)).map(([id]) => id).join(',');

  if (uiNodes)    diagram += `    class ${uiNodes} ui\n`;
  if (logicNodes) diagram += `    class ${logicNodes} logic\n`;
  if (dataNodes)  diagram += `    class ${dataNodes} data\n`;

  return diagram;
};

/**
 * Sequence diagram — shows the key files/modules interaction flow
 * based on actual file names in the repo
 */
export const generateSequenceDiagram = (repository) => {
  const files = repository?.structure?.files || [];
  const dirs  = repository?.structure?.directories || [];

  // Pick up to 5 meaningful participants from actual files/dirs
  const candidates = [
    ...dirs.filter(d => !d.includes('/') && !d.includes('\\')),
    ...files.filter(f => f.directory === '.' || f.directory === '').map(f => f.name)
  ].slice(0, 5);

  if (candidates.length < 2) {
    return fallbackSequence(repository?.name || 'App');
  }

  let diagram = 'sequenceDiagram\n';
  candidates.forEach((c, i) => {
    diagram += `    participant P${i} as ${sanitize(c, 20)}\n`;
  });

  // Generate a plausible call chain
  for (let i = 0; i < candidates.length - 1; i++) {
    diagram += `    P${i}->>P${i + 1}: calls\n`;
    if (i === candidates.length - 2) {
      diagram += `    P${i + 1}-->>P0: returns result\n`;
    }
  }

  return diagram;
};

/**
 * Workflow diagram — built from analysis workflows if present,
 * otherwise inferred from repo scripts/config files
 */
export const generateWorkflowDiagram = (workflows, repository) => {
  if (workflows && workflows.length > 0) {
    let diagram = 'graph LR\n';
    workflows.forEach((workflow, idx) => {
      const wid = `W${idx}`;
      diagram += `    ${wid}["${sanitize(workflow.name)}"]\n`;
      workflow.steps.forEach((step, si) => {
        const sid = `${wid}S${si}`;
        diagram += `    ${sid}["${sanitize(step, 30)}"]\n`;
        if (si === 0) diagram += `    ${wid} --> ${sid}\n`;
        if (si < workflow.steps.length - 1) diagram += `    ${sid} --> ${wid}S${si + 1}\n`;
      });
    });
    diagram += '    classDef wf fill:#3b82f6,stroke:#2563eb,stroke-width:2px,color:#fff\n';
    diagram += '    classDef step fill:#8b5cf6,stroke:#7c3aed,stroke-width:2px,color:#fff\n';
    return diagram;
  }

  // Infer from repo files
  const files = repository?.structure?.files || [];
  const names = files.map(f => f.name.toLowerCase());
  const steps = [];

  if (names.some(n => n.includes('install') || n === 'package.json' || n === 'requirements.txt'))
    steps.push('Install Dependencies');
  if (names.some(n => n.includes('config') || n.includes('.env')))
    steps.push('Configure Environment');
  if (names.some(n => n.includes('migrate') || n.includes('seed')))
    steps.push('Run Migrations');
  if (names.some(n => n.includes('test') || n.includes('spec')))
    steps.push('Run Tests');
  if (names.some(n => n.includes('build') || n.includes('webpack') || n.includes('vite')))
    steps.push('Build');
  if (names.some(n => n.includes('docker') || n.includes('deploy')))
    steps.push('Deploy');

  if (steps.length < 2) steps.push('Start App', 'Run');

  let diagram = 'graph LR\n';
  steps.forEach((s, i) => {
    diagram += `    S${i}["${s}"]\n`;
    if (i < steps.length - 1) diagram += `    S${i} --> S${i + 1}\n`;
  });
  diagram += '    classDef step fill:#3b82f6,stroke:#2563eb,stroke-width:2px,color:#fff\n';
  const ids = steps.map((_, i) => `S${i}`).join(',');
  diagram += `    class ${ids} step\n`;
  return diagram;
};

// ── Fallbacks ──────────────────────────────────────────────────────────────

const fallbackArchitecture = (name) => {
  const label = sanitize(name);
  return `graph TD\n    ROOT["📦 ${label}"] --> SRC["📁 Source"]\n    SRC --> LOGIC["⚙️ Logic"]\n    LOGIC --> OUTPUT["📤 Output"]\n    classDef root fill:#3b82f6,stroke:#2563eb,stroke-width:3px,color:#fff\n    class ROOT root\n`;
};

const fallbackSystem = (name) => {
  return `graph TB\n    SYS["🏗️ ${sanitize(name)}"]\n    SYS --> CODE["💻 Source Code"]\n    SYS --> CONFIG["⚙️ Config"]\n    classDef sys fill:#10b981,stroke:#059669,stroke-width:3px,color:#fff\n    class SYS sys\n`;
};

const fallbackSequence = (name) => {
  const label = sanitize(name, 20);
  return `sequenceDiagram\n    participant C as Client\n    participant A as ${label}\n    C->>A: Request\n    A-->>C: Response\n`;
};

// Made with Bob
