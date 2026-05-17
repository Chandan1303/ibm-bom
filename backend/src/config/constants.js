/**
 * Application constants
 */

module.exports = {
  // File types
  SUPPORTED_LANGUAGES: {
    '.js': 'JavaScript',
    '.jsx': 'JavaScript',
    '.ts': 'TypeScript',
    '.tsx': 'TypeScript',
    '.py': 'Python',
    '.java': 'Java',
    '.cs': 'C#',
    '.go': 'Go',
    '.rs': 'Rust',
    '.php': 'PHP',
    '.rb': 'Ruby',
    '.swift': 'Swift',
    '.kt': 'Kotlin'
  },

  // Directories to skip during parsing
  SKIP_DIRECTORIES: [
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
    'env',
    '.pytest_cache',
    'target'
  ],

  // Key configuration files
  CONFIG_FILES: [
    'package.json',
    'requirements.txt',
    'Pipfile',
    'pom.xml',
    'build.gradle',
    'Cargo.toml',
    'go.mod',
    'composer.json',
    'Gemfile',
    'Dockerfile',
    'docker-compose.yml'
  ],

  // Error codes
  ERROR_CODES: {
    FILE_TOO_LARGE: 'FILE_TOO_LARGE',
    INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
    REPOSITORY_NOT_FOUND: 'REPOSITORY_NOT_FOUND',
    FILE_NOT_FOUND: 'FILE_NOT_FOUND',
    MISSING_PARAMETERS: 'MISSING_PARAMETERS',
    INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR'
  }
};

// Made with Bob