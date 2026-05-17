# RepoMind AI - Implementation Guide

## Quick Start Implementation Order

This guide provides a step-by-step implementation sequence optimized for the 48-hour MVP timeline.

---

## Phase 1: Foundation Setup (Hours 0-8)

### Step 1.1: Initialize Project Structure
```bash
# Create main project directory
mkdir repomind-ai
cd repomind-ai

# Create frontend and backend directories
mkdir frontend backend docs

# Initialize git
git init
```

### Step 1.2: Setup Backend
```bash
cd backend

# Initialize Node.js project
npm init -y

# Install core dependencies
npm install express cors dotenv multer adm-zip uuid

# Install dev dependencies
npm install --save-dev nodemon

# Create directory structure
mkdir -p src/{config,controllers,services,middleware,routes,utils,cache}
mkdir uploads
```

**Create [`backend/package.json`](backend/package.json:1) scripts:**
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

### Step 1.3: Setup Frontend
```bash
cd ../frontend

# Create Vite + React project
npm create vite@latest . -- --template react

# Install dependencies
npm install

# Install additional packages
npm install axios react-router-dom @monaco-editor/react react-markdown

# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**Configure [`frontend/tailwind.config.js`](frontend/tailwind.config.js:1):**
```javascript
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: '#3B82F6',
        secondary: '#8B5CF6',
        success: '#10B981',
        dark: '#1F2937'
      }
    }
  },
  plugins: []
}
```

---

## Phase 2: Backend Core Implementation (Hours 8-16)

### Step 2.1: Create Express Server

**File: [`backend/server.js`](backend/server.js:1)**
```javascript
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const routes = require('./src/routes');
const errorHandler = require('./src/middleware/errorHandler');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', routes);

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### Step 2.2: Implement Upload Controller

**File: [`backend/src/controllers/uploadController.js`](backend/src/controllers/uploadController.js:1)**
```javascript
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const zipExtractor = require('../utils/zipExtractor');
const repositoryParser = require('../services/repositoryParser');

const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}.zip`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: (req, file, cb) => {
    if (path.extname(file.originalname) === '.zip') {
      cb(null, true);
    } else {
      cb(new Error('Only ZIP files are allowed'));
    }
  }
});

exports.uploadRepository = async (req, res, next) => {
  try {
    const file = req.file;
    const repoId = uuidv4();
    const extractPath = path.join('./uploads', repoId);

    // Extract ZIP
    await zipExtractor.extract(file.path, extractPath);

    // Parse repository structure
    const structure = await repositoryParser.parseStructure(extractPath);

    res.json({
      success: true,
      repositoryId: repoId,
      name: path.basename(file.originalname, '.zip'),
      structure
    });
  } catch (error) {
    next(error);
  }
};

exports.upload = upload;
```

### Step 2.3: Implement Repository Parser

**File: [`backend/src/services/repositoryParser.js`](backend/src/services/repositoryParser.js:1)**
```javascript
const fs = require('fs').promises;
const path = require('path');

class RepositoryParser {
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

  async walkDirectory(dir, structure, basePath) {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relativePath = path.relative(basePath, fullPath);

      // Skip node_modules, .git, etc.
      if (this.shouldSkip(entry.name)) continue;

      if (entry.isDirectory()) {
        structure.directories.push(relativePath);
        await this.walkDirectory(fullPath, structure, basePath);
      } else {
        const stats = await fs.stat(fullPath);
        structure.files.push({
          path: relativePath,
          name: entry.name,
          size: stats.size,
          extension: path.extname(entry.name)
        });
      }
    }
  }

  shouldSkip(name) {
    const skipList = ['node_modules', '.git', 'dist', 'build', '.next'];
    return skipList.includes(name) || name.startsWith('.');
  }

  detectTechnologies(files) {
    const technologies = {
      languages: new Set(),
      frameworks: new Set(),
      tools: new Set()
    };

    files.forEach(file => {
      // Detect languages
      const ext = file.extension;
      if (['.js', '.jsx'].includes(ext)) technologies.languages.add('JavaScript');
      if (['.ts', '.tsx'].includes(ext)) technologies.languages.add('TypeScript');
      if (ext === '.py') technologies.languages.add('Python');
      if (ext === '.java') technologies.languages.add('Java');

      // Detect frameworks
      if (file.name === 'package.json') {
        technologies.tools.add('npm');
      }
      if (file.name === 'requirements.txt') {
        technologies.tools.add('pip');
      }
    });

    return {
      languages: Array.from(technologies.languages),
      frameworks: Array.from(technologies.frameworks),
      tools: Array.from(technologies.tools)
    };
  }

  calculateStats(structure) {
    return {
      totalFiles: structure.files.length,
      totalDirectories: structure.directories.length,
      totalSize: structure.files.reduce((sum, f) => sum + f.size, 0)
    };
  }
}

module.exports = new RepositoryParser();
```

### Step 2.4: Create IBM Bob Adapter (Placeholder)

**File: [`backend/src/services/ibmBobAdapter.js`](backend/src/services/ibmBobAdapter.js:1)**
```javascript
class IBMBobAdapter {
  constructor() {
    // Will be initialized with IBM Bob SDK when available
    this.initialized = false;
  }

  async analyzeCodebase(context) {
    // Placeholder implementation
    // This will be replaced with actual IBM Bob API calls
    
    return {
      architecture: this.generateArchitectureSummary(context),
      workflows: this.identifyWorkflows(context),
      technologies: context.technologies,
      dependencies: this.analyzeDependencies(context)
    };
  }

  async explainFile(fileContext) {
    // Placeholder implementation
    
    return {
      purpose: `This file is part of the ${fileContext.repoName} project`,
      keyFunctions: [],
      dependencies: [],
      usage: 'File explanation will be generated by IBM Bob'
    };
  }

  async generateDocumentation(repoContext) {
    // Placeholder implementation
    
    return {
      readme: this.generateReadme(repoContext),
      setup: this.generateSetupGuide(repoContext),
      architecture: this.generateArchitectureDoc(repoContext),
      onboarding: this.generateOnboardingGuide(repoContext)
    };
  }

  // Helper methods for placeholder implementation
  generateArchitectureSummary(context) {
    const { languages, frameworks } = context.technologies;
    return `This project uses ${languages.join(', ')} with ${frameworks.length} frameworks detected.`;
  }

  identifyWorkflows(context) {
    return [
      'Application initialization',
      'Request handling',
      'Data processing'
    ];
  }

  analyzeDependencies(context) {
    return {
      production: {},
      development: {}
    };
  }

  generateReadme(context) {
    return `# ${context.name}\n\nProject documentation generated by RepoMind AI.`;
  }

  generateSetupGuide(context) {
    return `## Setup Instructions\n\n1. Clone the repository\n2. Install dependencies\n3. Run the application`;
  }

  generateArchitectureDoc(context) {
    return `## Architecture Overview\n\nThis project follows standard architectural patterns.`;
  }

  generateOnboardingGuide(context) {
    return `## Developer Onboarding\n\nWelcome to the project!`;
  }
}

module.exports = new IBMBobAdapter();
```

---

## Phase 3: Frontend Implementation (Hours 16-32)

### Step 3.1: Create API Service

**File: [`frontend/src/services/api.js`](frontend/src/services/api.js:1)**
```javascript
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const uploadRepository = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });

  return response.data;
};

export const analyzeRepository = async (repositoryId) => {
  const response = await api.post(`/analyze/${repositoryId}`);
  return response.data;
};

export const explainFile = async (repositoryId, filePath) => {
  const response = await api.post('/explain/file', {
    repositoryId,
    filePath
  });
  return response.data;
};

export const generateDocumentation = async (repositoryId) => {
  const response = await api.post(`/generate/documentation/${repositoryId}`);
  return response.data;
};

export default api;
```

### Step 3.2: Create Upload Component

**File: [`frontend/src/components/upload/UploadZone.jsx`](frontend/src/components/upload/UploadZone.jsx:1)**
```javascript
import { useState } from 'react';
import { uploadRepository } from '../../services/api';

export default function UploadZone({ onUploadComplete }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleDrop = async (e) => {
    e.preventDefault();
    setDragging(false);
    
    const file = e.dataTransfer.files[0];
    await handleUpload(file);
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    await handleUpload(file);
  };

  const handleUpload = async (file) => {
    if (!file || !file.name.endsWith('.zip')) {
      setError('Please upload a ZIP file');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const result = await uploadRepository(file);
      onUploadComplete(result);
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <div
        className={`border-4 border-dashed rounded-lg p-12 text-center transition-colors ${
          dragging ? 'border-primary bg-blue-50' : 'border-gray-300'
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <div className="text-6xl mb-4">📦</div>
        <h3 className="text-2xl font-bold mb-2">Upload Repository</h3>
        <p className="text-gray-600 mb-4">
          Drag and drop a ZIP file or click to browse
        </p>
        
        <input
          type="file"
          accept=".zip"
          onChange={handleFileSelect}
          className="hidden"
          id="file-upload"
          disabled={uploading}
        />
        
        <label
          htmlFor="file-upload"
          className="inline-block px-6 py-3 bg-primary text-white rounded-lg cursor-pointer hover:bg-blue-600 transition-colors"
        >
          {uploading ? 'Uploading...' : 'Select File'}
        </label>

        {error && (
          <div className="mt-4 p-3 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
```

### Step 3.3: Create Dashboard Component

**File: [`frontend/src/components/dashboard/Dashboard.jsx`](frontend/src/components/dashboard/Dashboard.jsx:1)**
```javascript
import { useState, useEffect } from 'react';
import { analyzeRepository, generateDocumentation } from '../../services/api';

export default function Dashboard({ repository }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const result = await analyzeRepository(repository.repositoryId);
      setAnalysis(result.analysis);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">{repository.name}</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Files</h3>
            <p className="text-3xl font-bold text-primary">
              {repository.structure?.stats?.totalFiles || 0}
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Languages</h3>
            <p className="text-3xl font-bold text-secondary">
              {repository.structure?.technologies?.languages?.length || 0}
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Size</h3>
            <p className="text-3xl font-bold text-success">
              {((repository.structure?.stats?.totalSize || 0) / 1024).toFixed(0)} KB
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h2 className="text-xl font-bold mb-4">Technologies</h2>
          <div className="flex flex-wrap gap-2">
            {repository.structure?.technologies?.languages?.map(lang => (
              <span key={lang} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
                {lang}
              </span>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? 'Analyzing...' : 'Analyze Repository'}
          </button>
        </div>

        {analysis && (
          <div className="mt-8 bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Analysis Results</h2>
            <div className="prose max-w-none">
              <p>{analysis.architecture}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## Phase 4: Integration & Testing (Hours 32-40)

### Step 4.1: Create Main App Component

**File: [`frontend/src/App.jsx`](frontend/src/App.jsx:1)**
```javascript
import { useState } from 'react';
import UploadZone from './components/upload/UploadZone';
import Dashboard from './components/dashboard/Dashboard';

function App() {
  const [repository, setRepository] = useState(null);

  const handleUploadComplete = (result) => {
    setRepository(result);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            RepoMind AI
          </h1>
          <p className="text-gray-600">
            Understand complex codebases in minutes, not days
          </p>
        </div>
      </header>

      <main className="py-8">
        {!repository ? (
          <UploadZone onUploadComplete={handleUploadComplete} />
        ) : (
          <Dashboard repository={repository} />
        )}
      </main>
    </div>
  );
}

export default App;
```

### Step 4.2: Testing Checklist

**Manual Testing:**
- [ ] Upload ZIP file successfully
- [ ] View repository structure
- [ ] Trigger analysis
- [ ] View analysis results
- [ ] Error handling works
- [ ] Loading states display correctly

**Test with Sample Repositories:**
1. Simple React app
2. Node.js Express API
3. Python Flask application

---

## Phase 5: Deployment (Hours 40-48)

### Step 5.1: Backend Deployment to Render

1. Create [`backend/.env.production`](backend/.env.production:1):
```
NODE_ENV=production
PORT=3000
CORS_ORIGIN=https://your-frontend.vercel.app
```

2. Push to GitHub
3. Create new Web Service on Render
4. Connect repository
5. Set environment variables
6. Deploy

### Step 5.2: Frontend Deployment to Vercel

1. Create [`frontend/.env.production`](frontend/.env.production:1):
```
VITE_API_URL=https://your-backend.onrender.com
```

2. Push to GitHub
3. Import project to Vercel
4. Configure build settings
5. Deploy

---

## Critical Implementation Notes

### Priority Features for MVP
1. ✅ Upload and parse repository
2. ✅ Display file structure
3. ✅ Basic analysis (placeholder)
4. ✅ Simple dashboard UI
5. ⚠️ Defer: Advanced visualizations
6. ⚠️ Defer: Real-time progress
7. ⚠️ Defer: User authentication

### IBM Bob Integration Points
When IBM Bob documentation arrives, update:
1. [`backend/src/services/ibmBobAdapter.js`](backend/src/services/ibmBobAdapter.js:1)
2. Add IBM Bob SDK initialization
3. Replace placeholder methods with actual API calls
4. Update context preparation if needed

### Performance Optimizations
- Limit file size to 100MB
- Cache analysis results
- Lazy load file contents
- Implement request debouncing

---

## Troubleshooting Guide

### Common Issues

**Issue: Upload fails**
- Check file size limit
- Verify ZIP format
- Check server logs

**Issue: CORS errors**
- Verify CORS_ORIGIN in backend
- Check API_URL in frontend
- Ensure both services are running

**Issue: Analysis timeout**
- Increase timeout limits
- Implement progress tracking
- Add retry logic

---

## Next Steps After MVP

1. Integrate actual IBM Bob API
2. Add GitHub API support
3. Implement advanced visualizations
4. Add user authentication
5. Create comprehensive test suite
6. Optimize performance
7. Add analytics tracking

---

**Document Version:** 1.0  
**Last Updated:** 2026-05-16  
**Status:** Ready for Implementation