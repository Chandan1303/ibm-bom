const fs = require('fs').promises;
const path = require('path');

class RepositoryParser {
  /**
   * Parse repository structure and extract metadata
   */
  async parseStructure(repoPath) {
    const structure = {
      files: [],
      directories: [],
      tree: {}
    };

    await this.walkDirectory(repoPath, structure, repoPath);
    
    return {
      structure,
      technologies: this.detectTechnologies(structure.files),
      stats: this.calculateStats(structure)
    };
  }

  /**
   * Recursively walk through directory
   */
  async walkDirectory(dir, structure, basePath) {
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        const relativePath = path.relative(basePath, fullPath);

        // Skip certain directories
        if (this.shouldSkip(entry.name)) continue;

        if (entry.isDirectory()) {
          structure.directories.push(relativePath);
          await this.walkDirectory(fullPath, structure, basePath);
        } else {
          const stats = await fs.stat(fullPath);
          structure.files.push({
            path: relativePath.replace(/\\/g, '/'), // Normalize path separators
            name: entry.name,
            size: stats.size,
            extension: path.extname(entry.name),
            directory: path.dirname(relativePath).replace(/\\/g, '/')
          });
        }
      }
    } catch (error) {
      console.error(`Error walking directory ${dir}:`, error);
    }
  }

  /**
   * Check if directory/file should be skipped
   */
  shouldSkip(name) {
    const skipList = [
      'node_modules',
      '.git',
      'dist',
      'build',
      '.next',
      'coverage',
      '.vscode',
      '.idea',
      '__pycache__',
      'venv',
      'env'
    ];
    return skipList.includes(name) || name.startsWith('.');
  }

  /**
   * Detect technologies used in the repository
   */
  detectTechnologies(files) {
    const technologies = {
      languages: new Set(),
      frameworks: new Set(),
      tools: new Set()
    };

    const fileNames = files.map(f => f.name);
    const extensions = files.map(f => f.extension);

    // Detect languages by extension
    extensions.forEach(ext => {
      switch (ext) {
        case '.js':
        case '.jsx':
          technologies.languages.add('JavaScript');
          break;
        case '.ts':
        case '.tsx':
          technologies.languages.add('TypeScript');
          break;
        case '.py':
          technologies.languages.add('Python');
          break;
        case '.java':
          technologies.languages.add('Java');
          break;
        case '.cs':
          technologies.languages.add('C#');
          break;
        case '.go':
          technologies.languages.add('Go');
          break;
        case '.rs':
          technologies.languages.add('Rust');
          break;
        case '.php':
          technologies.languages.add('PHP');
          break;
        case '.rb':
          technologies.languages.add('Ruby');
          break;
        case '.swift':
          technologies.languages.add('Swift');
          break;
        case '.kt':
          technologies.languages.add('Kotlin');
          break;
      }
    });

    // Detect frameworks and tools by config files
    fileNames.forEach(name => {
      switch (name) {
        case 'package.json':
          technologies.tools.add('npm');
          technologies.frameworks.add('Node.js');
          break;
        case 'requirements.txt':
        case 'Pipfile':
          technologies.tools.add('pip');
          break;
        case 'pom.xml':
        case 'build.gradle':
          technologies.tools.add('Maven/Gradle');
          break;
        case 'Cargo.toml':
          technologies.tools.add('Cargo');
          break;
        case 'go.mod':
          technologies.tools.add('Go Modules');
          break;
        case 'composer.json':
          technologies.tools.add('Composer');
          break;
        case 'Gemfile':
          technologies.tools.add('Bundler');
          break;
        case 'Dockerfile':
          technologies.tools.add('Docker');
          break;
        case '.gitignore':
          technologies.tools.add('Git');
          break;
      }
    });

    return {
      languages: Array.from(technologies.languages),
      frameworks: Array.from(technologies.frameworks),
      tools: Array.from(technologies.tools)
    };
  }

  /**
   * Calculate repository statistics
   */
  calculateStats(structure) {
    const totalSize = structure.files.reduce((sum, f) => sum + f.size, 0);
    
    // Count files by extension
    const filesByExtension = {};
    structure.files.forEach(file => {
      const ext = file.extension || 'no-extension';
      filesByExtension[ext] = (filesByExtension[ext] || 0) + 1;
    });

    return {
      totalFiles: structure.files.length,
      totalDirectories: structure.directories.length,
      totalSize,
      filesByExtension
    };
  }

  /**
   * Identify key files in the repository
   */
  identifyKeyFiles(files) {
    const keyFilePatterns = [
      'package.json',
      'README.md',
      'index.js',
      'index.ts',
      'main.py',
      'app.py',
      'Main.java',
      'main.go',
      'Cargo.toml',
      'docker-compose.yml',
      'Dockerfile'
    ];

    return files.filter(file => 
      keyFilePatterns.some(pattern => 
        file.name.toLowerCase() === pattern.toLowerCase()
      )
    );
  }

  /**
   * Read file content
   */
  async readFile(filePath) {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return content;
    } catch (error) {
      console.error(`Error reading file ${filePath}:`, error);
      return null;
    }
  }
}

module.exports = new RepositoryParser();

// Made with Bob
