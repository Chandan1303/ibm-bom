# RepoMind AI - Project Structure

## Directory Layout

```
repomind-ai/
├── frontend/                      # React frontend application
│   ├── public/
│   │   ├── index.html
│   │   └── favicon.ico
│   ├── src/
│   │   ├── components/           # React components
│   │   │   ├── common/          # Reusable components
│   │   │   │   ├── Button.jsx
│   │   │   │   ├── Card.jsx
│   │   │   │   ├── Loading.jsx
│   │   │   │   └── ErrorBoundary.jsx
│   │   │   ├── upload/
│   │   │   │   ├── UploadZone.jsx
│   │   │   │   └── UploadProgress.jsx
│   │   │   ├── dashboard/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── OverviewCard.jsx
│   │   │   │   ├── TechStackBadges.jsx
│   │   │   │   └── QuickStats.jsx
│   │   │   ├── explorer/
│   │   │   │   ├── FileExplorer.jsx
│   │   │   │   ├── FileTree.jsx
│   │   │   │   ├── FileViewer.jsx
│   │   │   │   └── ExplanationPanel.jsx
│   │   │   ├── documentation/
│   │   │   │   ├── DocumentationViewer.jsx
│   │   │   │   ├── MarkdownRenderer.jsx
│   │   │   │   └── ExportButton.jsx
│   │   │   └── layout/
│   │   │       ├── Header.jsx
│   │   │       ├── Sidebar.jsx
│   │   │       └── MainLayout.jsx
│   │   ├── pages/               # Page components
│   │   │   ├── Home.jsx
│   │   │   ├── Upload.jsx
│   │   │   ├── Repository.jsx
│   │   │   └── NotFound.jsx
│   │   ├── services/            # API services
│   │   │   ├── api.js
│   │   │   ├── uploadService.js
│   │   │   ├── analysisService.js
│   │   │   └── documentationService.js
│   │   ├── context/             # React Context
│   │   │   └── RepositoryContext.jsx
│   │   ├── hooks/               # Custom hooks
│   │   │   ├── useRepository.js
│   │   │   ├── useAnalysis.js
│   │   │   └── useFileExplorer.js
│   │   ├── utils/               # Utility functions
│   │   │   ├── fileHelpers.js
│   │   │   ├── formatters.js
│   │   │   └── validators.js
│   │   ├── styles/              # Global styles
│   │   │   └── index.css
│   │   ├── App.jsx              # Main App component
│   │   └── main.jsx             # Entry point
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── .env.example
│
├── backend/                       # Node.js/Express backend
│   ├── src/
│   │   ├── config/               # Configuration files
│   │   │   ├── index.js
│   │   │   └── constants.js
│   │   ├── controllers/          # Route controllers
│   │   │   ├── uploadController.js
│   │   │   ├── repositoryController.js
│   │   │   ├── analysisController.js
│   │   │   └── documentationController.js
│   │   ├── services/             # Business logic
│   │   │   ├── repositoryParser.js
│   │   │   ├── ibmBobAdapter.js
│   │   │   ├── analysisService.js
│   │   │   ├── explanationService.js
│   │   │   └── documentationService.js
│   │   ├── middleware/           # Express middleware
│   │   │   ├── errorHandler.js
│   │   │   ├── validateUpload.js
│   │   │   └── rateLimiter.js
│   │   ├── routes/               # API routes
│   │   │   ├── index.js
│   │   │   ├── upload.js
│   │   │   ├── repository.js
│   │   │   ├── analysis.js
│   │   │   └── documentation.js
│   │   ├── utils/                # Utility functions
│   │   │   ├── fileUtils.js
│   │   │   ├── zipExtractor.js
│   │   │   ├── technologyDetector.js
│   │   │   └── contextBuilder.js
│   │   ├── cache/                # In-memory cache
│   │   │   └── cacheManager.js
│   │   └── app.js                # Express app setup
│   ├── uploads/                  # Temporary upload directory
│   ├── package.json
│   ├── .env.example
│   └── server.js                 # Server entry point
│
├── docs/                          # Additional documentation
│   ├── API.md                    # API documentation
│   ├── DEPLOYMENT.md             # Deployment guide
│   └── DEVELOPMENT.md            # Development guide
│
├── .gitignore
├── README.md
├── TECHNICAL_SPECIFICATION.md
└── PROJECT_STRUCTURE.md
```

---

## Component Specifications

### Frontend Components

#### 1. UploadZone Component
**Purpose:** Handle repository ZIP file uploads

**Props:**
```javascript
{
  onUploadComplete: (repositoryId) => void,
  maxSize: number,  // in MB
  acceptedTypes: string[]
}
```

**Features:**
- Drag-and-drop interface
- File validation
- Progress indicator
- Error handling

---

#### 2. Dashboard Component
**Purpose:** Display repository overview and analysis results

**State:**
```javascript
{
  repository: {
    id: string,
    name: string,
    structure: object,
    technologies: array,
    analysis: object
  },
  loading: boolean,
  error: string
}
```

**Features:**
- Repository metadata display
- Technology stack badges
- Architecture summary
- Quick action buttons

---

#### 3. FileExplorer Component
**Purpose:** Browse repository files and view explanations

**Props:**
```javascript
{
  repositoryId: string,
  structure: object,
  onFileSelect: (filePath) => void
}
```

**Features:**
- Tree view navigation
- File search/filter
- Syntax highlighting
- Explanation panel

---

#### 4. DocumentationViewer Component
**Purpose:** Display generated documentation

**Props:**
```javascript
{
  documentation: {
    readme: string,
    setup: string,
    architecture: string,
    onboarding: string
  }
}
```

**Features:**
- Tab navigation
- Markdown rendering
- Export functionality
- Copy to clipboard

---

### Backend Services

#### 1. RepositoryParser Service
**Purpose:** Parse and analyze repository structure

**Methods:**
```javascript
class RepositoryParser {
  async parseStructure(repoPath)
  // Returns: { files, directories, structure }
  
  detectTechnologies(files)
  // Returns: { languages, frameworks, tools }
  
  extractDependencies(packageFiles)
  // Returns: { dependencies, devDependencies }
  
  identifyEntryPoints()
  // Returns: { main, scripts, configs }
  
  categorizeFiles()
  // Returns: { source, tests, configs, docs }
}
```

---

#### 2. IBMBobAdapter Service
**Purpose:** Interface with IBM Bob for analysis

**Methods:**
```javascript
class IBMBobAdapter {
  constructor(config)
  
  async analyzeCodebase(context)
  // Input: Repository context
  // Output: Architecture summary, workflows
  
  async explainFile(fileContext)
  // Input: File content + repo context
  // Output: File explanation
  
  async generateDocumentation(repoContext)
  // Input: Complete repo context
  // Output: Documentation set
}
```

**Context Structure:**
```javascript
{
  structure: {
    files: [],
    directories: [],
    tree: {}
  },
  technologies: {
    languages: [],
    frameworks: [],
    tools: []
  },
  dependencies: {
    production: {},
    development: {}
  },
  entryPoints: {
    main: string,
    scripts: {},
    configs: []
  },
  keyFiles: [
    {
      path: string,
      type: string,
      content: string
    }
  ]
}
```

---

#### 3. AnalysisService
**Purpose:** Coordinate repository analysis

**Methods:**
```javascript
class AnalysisService {
  async analyzeRepository(repoId)
  // Orchestrates full analysis
  
  async getArchitectureSummary(repoId)
  // Returns architecture overview
  
  async getDependencyGraph(repoId)
  // Returns dependency relationships
  
  async getWorkflowExplanation(repoId)
  // Returns workflow descriptions
}
```

---

## API Endpoints Specification

### 1. Upload Endpoint
```
POST /api/upload
Content-Type: multipart/form-data

Request Body:
- file: ZIP file (max 100MB)

Response:
{
  success: true,
  repositoryId: "uuid",
  name: "repository-name",
  size: 1024000,
  fileCount: 150
}
```

---

### 2. Repository Structure Endpoint
```
GET /api/repository/:id/structure

Response:
{
  success: true,
  structure: {
    files: [...],
    directories: [...],
    tree: {...}
  },
  technologies: [...],
  stats: {
    totalFiles: 150,
    totalSize: 1024000,
    languages: {...}
  }
}
```

---

### 3. Analysis Endpoint
```
POST /api/analyze/:id

Response:
{
  success: true,
  analysis: {
    architecture: "...",
    workflows: [...],
    technologies: [...],
    dependencies: {...}
  }
}
```

---

### 4. File Explanation Endpoint
```
POST /api/explain/file
Content-Type: application/json

Request Body:
{
  repositoryId: "uuid",
  filePath: "src/app.js"
}

Response:
{
  success: true,
  explanation: {
    purpose: "...",
    keyFunctions: [...],
    dependencies: [...],
    usage: "..."
  }
}
```

---

### 5. Documentation Generation Endpoint
```
POST /api/generate/documentation/:id

Response:
{
  success: true,
  documentation: {
    readme: "...",
    setup: "...",
    architecture: "...",
    onboarding: "..."
  }
}
```

---

## State Management

### Repository Context
```javascript
const RepositoryContext = createContext({
  repository: null,
  analysis: null,
  documentation: null,
  loading: false,
  error: null,
  
  // Actions
  uploadRepository: (file) => {},
  analyzeRepository: (id) => {},
  explainFile: (id, path) => {},
  generateDocumentation: (id) => {},
  clearRepository: () => {}
});
```

---

## File Type Detection

### Supported Languages
```javascript
const LANGUAGE_EXTENSIONS = {
  javascript: ['.js', '.jsx', '.mjs'],
  typescript: ['.ts', '.tsx'],
  python: ['.py'],
  java: ['.java'],
  csharp: ['.cs'],
  go: ['.go'],
  rust: ['.rs'],
  php: ['.php'],
  ruby: ['.rb'],
  swift: ['.swift'],
  kotlin: ['.kt']
};
```

### Framework Detection
```javascript
const FRAMEWORK_INDICATORS = {
  react: ['package.json contains react', 'jsx files'],
  vue: ['package.json contains vue', 'vue files'],
  angular: ['package.json contains @angular', 'angular.json'],
  express: ['package.json contains express'],
  django: ['manage.py', 'settings.py'],
  flask: ['app.py with Flask import'],
  spring: ['pom.xml with spring', 'build.gradle with spring']
};
```

---

## Error Handling

### Frontend Error Types
```javascript
const ErrorTypes = {
  UPLOAD_FAILED: 'Upload failed',
  FILE_TOO_LARGE: 'File exceeds size limit',
  INVALID_FORMAT: 'Invalid file format',
  ANALYSIS_FAILED: 'Analysis failed',
  NETWORK_ERROR: 'Network error',
  SERVER_ERROR: 'Server error'
};
```

### Backend Error Responses
```javascript
{
  success: false,
  error: {
    code: 'ERROR_CODE',
    message: 'Human-readable message',
    details: {...}
  }
}
```

---

## Caching Strategy

### Cache Structure
```javascript
const cache = {
  repositories: {
    [id]: {
      structure: {...},
      analysis: {...},
      documentation: {...},
      timestamp: Date,
      ttl: 3600000  // 1 hour
    }
  }
};
```

### Cache Operations
```javascript
class CacheManager {
  set(key, value, ttl)
  get(key)
  has(key)
  delete(key)
  clear()
  cleanup()  // Remove expired entries
}
```

---

## Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:3000
VITE_MAX_UPLOAD_SIZE=104857600
VITE_SUPPORTED_FORMATS=.zip
```

### Backend (.env)
```
PORT=3000
NODE_ENV=development
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=104857600
IBM_BOB_API_KEY=your_api_key_here
IBM_BOB_API_URL=https://api.ibm-bob.com
CACHE_TTL=3600000
CORS_ORIGIN=http://localhost:5173
```

---

## Development Scripts

### Frontend (package.json)
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint src --ext js,jsx",
    "format": "prettier --write src/**/*.{js,jsx}"
  }
}
```

### Backend (package.json)
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "jest",
    "lint": "eslint src --ext js",
    "format": "prettier --write src/**/*.js"
  }
}
```

---

## Testing Structure

### Frontend Tests
```
frontend/src/
├── components/
│   └── __tests__/
│       ├── UploadZone.test.jsx
│       ├── Dashboard.test.jsx
│       └── FileExplorer.test.jsx
└── services/
    └── __tests__/
        ├── api.test.js
        └── uploadService.test.js
```

### Backend Tests
```
backend/src/
├── controllers/
│   └── __tests__/
│       └── uploadController.test.js
└── services/
    └── __tests__/
        ├── repositoryParser.test.js
        └── analysisService.test.js
```

---

## Deployment Checklist

### Pre-Deployment
- [ ] Environment variables configured
- [ ] Build process tested
- [ ] API endpoints tested
- [ ] Error handling verified
- [ ] Security measures implemented
- [ ] Performance optimized

### Backend Deployment (Render)
- [ ] Create new Web Service
- [ ] Connect GitHub repository
- [ ] Set environment variables
- [ ] Configure build command
- [ ] Set start command
- [ ] Deploy and test

### Frontend Deployment (Vercel)
- [ ] Connect GitHub repository
- [ ] Configure build settings
- [ ] Set environment variables
- [ ] Deploy and test
- [ ] Configure custom domain (optional)

---

**Document Version:** 1.0  
**Last Updated:** 2026-05-16  
**Status:** Ready for Implementation