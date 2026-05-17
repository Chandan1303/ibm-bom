# RepoMind AI - Technical Specification

## Project Overview
**Timeline:** 48-hour MVP  
**Integration:** IBM Bob (documentation to be provided)  
**Repository Method:** Direct upload (GitHub API as future enhancement)

---

## System Architecture

```mermaid
graph TB
    subgraph Frontend
        A[React App] --> B[Upload Interface]
        A --> C[Dashboard]
        A --> D[File Explorer]
        A --> E[Documentation Viewer]
    end
    
    subgraph Backend
        F[Express API] --> G[Upload Handler]
        F --> H[Repository Parser]
        F --> I[IBM Bob Integration Layer]
        I --> J[Analysis Service]
        I --> K[Explanation Service]
        I --> L[Documentation Service]
    end
    
    subgraph Storage
        M[File System/Temp Storage]
        N[Analysis Cache]
    end
    
    B --> G
    C --> J
    D --> K
    E --> L
    G --> H
    H --> M
    J --> N
    K --> N
    L --> N
```

---

## Core Components

### 1. Frontend Architecture

#### Technology Stack
- **Framework:** React 18+
- **Styling:** Tailwind CSS
- **Code Display:** Monaco Editor
- **Visualization:** React Flow (for architecture diagrams)
- **HTTP Client:** Axios
- **Routing:** React Router
- **State Management:** React Context API + Hooks

#### Key Components

**UploadInterface Component**
- Drag-and-drop repository upload
- ZIP file support
- Upload progress indicator
- File validation (max size, file types)

**Dashboard Component**
- Repository overview card
- Technology stack detection display
- Architecture summary panel
- Quick stats (files, languages, dependencies)
- Navigation to detailed views

**FileExplorer Component**
- Tree view of repository structure
- File type icons
- Search/filter functionality
- Click to view file explanation
- Syntax highlighting via Monaco Editor

**DocumentationViewer Component**
- Generated README display
- Setup instructions
- Architecture documentation
- Onboarding guide
- Export to markdown functionality

**ArchitectureVisualization Component**
- Interactive flow diagram using React Flow
- Component relationship visualization
- Dependency graph
- Clickable nodes for details

---

### 2. Backend Architecture

#### Technology Stack
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **File Processing:** Multer (file uploads), AdmZip (ZIP extraction)
- **IBM Bob Integration:** Custom adapter layer
- **Parsing:** Tree-sitter (code parsing), glob (file matching)

#### API Endpoints

```
POST /api/upload
- Upload repository ZIP file
- Extract and store temporarily
- Return repository ID

GET /api/repository/:id/structure
- Return parsed repository structure
- File tree with metadata

POST /api/analyze/:id
- Trigger IBM Bob analysis
- Return architecture summary, tech stack, workflows

POST /api/explain/file
- Request file explanation from IBM Bob
- Body: { repositoryId, filePath }
- Return contextual explanation

POST /api/generate/documentation/:id
- Generate complete documentation
- Return README, setup guide, architecture docs

GET /api/repository/:id/insights
- Return cached analysis results
- Architecture, dependencies, workflows
```

#### Key Services

**RepositoryParser Service**
```javascript
class RepositoryParser {
  parseStructure(repoPath)
  detectTechnologies(files)
  extractDependencies(packageFiles)
  identifyEntryPoints()
  categorizeFiles()
}
```

**IBMBobIntegration Service**
```javascript
class IBMBobIntegration {
  analyzeRepository(repoContext)
  explainFile(fileContent, repoContext)
  generateDocumentation(repoContext)
  summarizeArchitecture(repoContext)
}
```

**AnalysisService**
```javascript
class AnalysisService {
  async analyzeRepository(repoId)
  async getArchitectureSummary(repoId)
  async getDependencyGraph(repoId)
  async getWorkflowExplanation(repoId)
}
```

---

## IBM Bob Integration Strategy

### Integration Layer Design

Since IBM Bob documentation will be provided separately, we'll create a flexible adapter pattern:

```javascript
// ibm-bob-adapter.js
class IBMBobAdapter {
  constructor(config) {
    this.config = config;
    // Initialize IBM Bob client when docs are available
  }

  async analyzeCodebase(context) {
    // Context includes:
    // - Repository structure
    // - File contents
    // - Dependencies
    // - Entry points
    
    // IBM Bob processes and returns:
    // - Architecture summary
    // - Technology stack
    // - Workflow explanations
  }

  async explainFile(fileContext) {
    // File context includes:
    // - File content
    // - File path
    // - Repository context
    // - Related files
    
    // IBM Bob returns:
    // - Purpose explanation
    // - Key functions/classes
    // - Dependencies
    // - Usage examples
  }

  async generateDocumentation(repoContext) {
    // IBM Bob generates:
    // - README.md
    // - SETUP.md
    // - ARCHITECTURE.md
    // - ONBOARDING.md
  }
}
```

### Context Preparation for IBM Bob

```javascript
function prepareRepositoryContext(repoPath) {
  return {
    structure: parseFileTree(repoPath),
    technologies: detectTechnologies(repoPath),
    dependencies: extractDependencies(repoPath),
    entryPoints: identifyEntryPoints(repoPath),
    keyFiles: identifyKeyFiles(repoPath),
    codeSnippets: extractImportantCode(repoPath)
  };
}
```

---

## Data Flow

### Repository Upload Flow
1. User uploads ZIP file via frontend
2. Backend receives and validates file
3. Extract ZIP to temporary directory
4. Parse repository structure
5. Generate repository ID
6. Return structure to frontend
7. Display file tree in UI

### Analysis Flow
1. User triggers analysis from dashboard
2. Frontend sends analysis request
3. Backend prepares repository context
4. Context sent to IBM Bob
5. IBM Bob analyzes and returns insights
6. Backend caches results
7. Frontend displays architecture summary

### File Explanation Flow
1. User clicks file in explorer
2. Frontend requests file explanation
3. Backend retrieves file content
4. Prepare file context with repo context
5. Send to IBM Bob for explanation
6. Return explanation to frontend
7. Display in explanation panel

### Documentation Generation Flow
1. User clicks "Generate Docs" button
2. Backend prepares complete repo context
3. IBM Bob generates documentation set
4. Backend formats and caches docs
5. Frontend displays in documentation viewer
6. User can export to markdown files

---

## Database Schema (Optional - MVP uses in-memory cache)

```javascript
// For future enhancement
const RepositorySchema = {
  id: String,
  name: String,
  uploadedAt: Date,
  structure: Object,
  technologies: Array,
  analysis: {
    architecture: String,
    workflows: Array,
    dependencies: Object
  },
  documentation: {
    readme: String,
    setup: String,
    architecture: String,
    onboarding: String
  }
};
```

---

## UI/UX Design

### Color Scheme
- Primary: Blue (#3B82F6)
- Secondary: Purple (#8B5CF6)
- Success: Green (#10B981)
- Background: Dark (#1F2937)
- Text: Light (#F9FAFB)

### Layout Structure

```
┌─────────────────────────────────────────┐
│           Header / Navigation            │
├─────────────────────────────────────────┤
│                                          │
│  ┌────────────┐  ┌──────────────────┐  │
│  │            │  │                   │  │
│  │  Sidebar   │  │   Main Content    │  │
│  │  - Upload  │  │   - Dashboard     │  │
│  │  - Files   │  │   - Analysis      │  │
│  │  - Docs    │  │   - Explanation   │  │
│  │            │  │                   │  │
│  └────────────┘  └──────────────────┘  │
│                                          │
└─────────────────────────────────────────┘
```

### Key Screens

1. **Upload Screen**
   - Drag-drop zone
   - File size indicator
   - Upload progress bar

2. **Dashboard Screen**
   - Repository overview card
   - Technology badges
   - Architecture summary
   - Quick actions (Analyze, Generate Docs)

3. **File Explorer Screen**
   - Left: File tree
   - Right: File content + explanation panel

4. **Documentation Screen**
   - Tab navigation (README, Setup, Architecture, Onboarding)
   - Markdown rendering
   - Export buttons

---

## MVP Feature Prioritization

### Must-Have (48-hour MVP)
- ✅ Repository ZIP upload
- ✅ File structure parsing and display
- ✅ IBM Bob integration layer
- ✅ Basic architecture analysis
- ✅ File explanation (top 5-10 important files)
- ✅ README generation
- ✅ Simple dashboard UI
- ✅ File explorer with syntax highlighting

### Nice-to-Have (Post-MVP)
- GitHub API integration
- Real-time analysis progress
- Advanced visualizations (React Flow diagrams)
- User authentication
- Repository history
- Comparison between repositories
- Export analysis reports

### Future Enhancements
- Multi-repository workspace
- Team collaboration features
- Custom analysis templates
- Integration with IDEs
- AI-powered code suggestions

---

## Development Phases

### Phase 1: Foundation (Hours 0-8)
- Set up project structure
- Initialize React + Tailwind frontend
- Initialize Express backend
- Create basic upload endpoint
- Implement file parsing

### Phase 2: IBM Bob Integration (Hours 8-16)
- Create IBM Bob adapter layer
- Implement context preparation
- Build analysis service
- Build explanation service
- Build documentation service

### Phase 3: Frontend Development (Hours 16-32)
- Build upload interface
- Create dashboard layout
- Implement file explorer
- Add documentation viewer
- Connect to backend APIs

### Phase 4: Integration & Testing (Hours 32-40)
- End-to-end testing
- Error handling
- Loading states
- UI polish
- Bug fixes

### Phase 5: Deployment (Hours 40-48)
- Deploy backend to Render
- Deploy frontend to Vercel
- Environment configuration
- Final testing
- Documentation

---

## Technical Considerations

### Performance
- Limit repository size (max 100MB for MVP)
- Cache analysis results
- Lazy load file contents
- Debounce search/filter operations

### Security
- Validate uploaded files
- Sanitize file paths
- Implement rate limiting
- Clean up temporary files
- No sensitive data storage

### Error Handling
- Graceful upload failures
- IBM Bob API error handling
- Network timeout handling
- User-friendly error messages

### Scalability (Future)
- Queue system for analysis jobs
- Database for persistent storage
- CDN for static assets
- Horizontal scaling for backend

---

## Testing Strategy

### Unit Tests
- Repository parser functions
- File categorization logic
- Context preparation utilities

### Integration Tests
- Upload endpoint
- Analysis workflow
- Documentation generation

### E2E Tests
- Complete user flow: Upload → Analyze → View
- File explanation workflow
- Documentation generation workflow

---

## Deployment Configuration

### Backend (Render)
```yaml
services:
  - type: web
    name: repomind-api
    env: node
    buildCommand: npm install
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: IBM_BOB_API_KEY
        sync: false
```

### Frontend (Vercel)
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "env": {
    "VITE_API_URL": "https://repomind-api.onrender.com"
  }
}
```

---

## Success Metrics

### MVP Success Criteria
- ✅ Successfully upload and parse repository
- ✅ Generate architecture summary
- ✅ Explain at least 5 key files
- ✅ Generate README documentation
- ✅ Complete workflow in under 2 minutes
- ✅ Deployed and accessible online

### Demo Preparation
- Test with 2-3 sample repositories
- Prepare walkthrough script
- Record demo video
- Create presentation slides

---

## Risk Mitigation

### Risk: IBM Bob API Integration Complexity
**Mitigation:** Create flexible adapter layer that can be easily updated when documentation arrives

### Risk: 48-hour Timeline
**Mitigation:** Focus on core features only, defer nice-to-haves, use pre-built components

### Risk: Repository Parsing Complexity
**Mitigation:** Start with common project types (React, Node.js), expand support iteratively

### Risk: Deployment Issues
**Mitigation:** Test deployment early, use proven platforms (Vercel, Render)

---

## Next Steps

1. Review and approve this technical specification
2. Set up development environment
3. Create project structure
4. Begin Phase 1 implementation
5. Integrate IBM Bob when documentation is available

---

**Document Version:** 1.0  
**Last Updated:** 2026-05-16  
**Status:** Ready for Implementation