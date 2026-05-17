# 🧠 RepoMind AI - Advanced Code Analysis Platform

> **AI-Powered Repository Analysis & Documentation Generator**  
> Powered by IBM Bob AI | Built with React & Node.js

[![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)](https://github.com/yourusername/repomind-ai)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-61dafb.svg)](https://reactjs.org/)
[![Node](https://img.shields.io/badge/Node-18+-339933.svg)](https://nodejs.org/)

---

## 🌟 What's New in v2.0

### 🎨 Professional UI Enhancements
- ✅ **Light & Dark Theme** - Seamless theme switching with persistence
- ✅ **Modern Design** - Glass morphism, gradients, and smooth animations
- ✅ **Responsive Layout** - Optimized for mobile, tablet, and desktop
- ✅ **Accessibility** - WCAG compliant with keyboard navigation

### 🚀 Advanced Features
- ✅ **Notification System** - Toast notifications for all actions
- ✅ **Settings Panel** - Customizable preferences (Ctrl+K)
- ✅ **Search & Filter** - Find technologies and files instantly
- ✅ **Export Functionality** - Download documentation as Markdown
- ✅ **Copy to Clipboard** - One-click copy for all content
- ✅ **Analytics Dashboard** - Preview of upcoming metrics (placeholder)
- ✅ **Keyboard Shortcuts** - Efficient navigation and actions

---

## 📋 Table of Contents

- [Features](#-features)
- [Quick Start](#-quick-start)
- [Installation](#-installation)
- [Usage](#-usage)
- [Documentation](#-documentation)
- [Architecture](#-architecture)
- [API Reference](#-api-reference)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### Core Capabilities
- 🔍 **AI-Powered Analysis** - Deep code understanding using IBM Bob AI
- 📚 **Auto Documentation** - Generate README, setup guides, and architecture docs
- 📁 **File Explanations** - Understand any file with AI explanations
- 🔗 **GitHub Integration** - Analyze repositories directly from GitHub URLs
- 📦 **ZIP Upload** - Upload local repositories (up to 100MB)
- 🛠️ **Technology Detection** - Automatic language and framework identification

### UI/UX Features
- 🌓 **Theme Switching** - Light and dark modes with smooth transitions
- 🔔 **Smart Notifications** - Success, error, warning, and info messages
- ⚙️ **Settings Panel** - Customize behavior and appearance
- 🔍 **Advanced Search** - Filter technologies and search files
- 💾 **Export Options** - Download documentation as Markdown files
- 📋 **Copy Functionality** - Copy content with one click
- ⌨️ **Keyboard Shortcuts** - Fast navigation (Ctrl+K for settings)
- 📊 **Analytics Preview** - Upcoming metrics dashboard

### Technical Features
- ⚡ **Fast Performance** - Optimized React components with lazy loading
- 🎨 **Modern Design** - Tailwind CSS with custom animations
- 📱 **Mobile Responsive** - Works perfectly on all devices
- 🔒 **Secure** - Environment-based configuration
- 💾 **Caching** - Smart caching for faster responses
- 🔄 **Real-time Updates** - Live progress tracking

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- IBM Bob API key (get from [IBM watsonx](https://www.ibm.com/watsonx))

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/repomind-ai.git
cd repomind-ai
```

### 2. Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your IBM_BOB_API_KEY
npm run dev
```

### 3. Setup Frontend
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env if needed (default: http://localhost:3000)
npm run dev
```

### 4. Access Application
Open your browser and navigate to: **http://localhost:5173**

---

## 📦 Installation

### Backend Setup

```bash
cd backend
npm install
```

**Environment Variables** (`.env`):
```env
PORT=3000
IBM_BOB_API_KEY=your_api_key_here
IBM_BOB_API_URL=https://api.ibm.com/bob
NODE_ENV=development
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=104857600
CACHE_TTL=3600
```

### Frontend Setup

```bash
cd frontend
npm install
```

**Environment Variables** (`.env`):
```env
VITE_API_URL=http://localhost:3000
```

---

## 🎯 Usage

### Upload Repository

#### Method 1: ZIP Upload
1. Prepare a ZIP file of your repository
2. Click "📦 Upload ZIP" tab
3. Drag & drop or select file
4. Wait for processing

#### Method 2: GitHub URL
1. Click "🔗 GitHub URL" tab
2. Enter repository URL: `https://github.com/username/repo`
3. Click "🚀 Analyze Repository"

### Analyze Code
1. Click "🔍 Analyze Repository" button
2. View architecture, workflows, and recommendations
3. Explore detected technologies

### Generate Documentation
1. Click "📚 Generate Docs" button
2. View generated documentation:
   - 📄 README
   - ⚙️ Setup Guide
   - 🏗️ Architecture
   - 🎓 Onboarding Guide
3. Export or copy as needed

### Explore Files
1. Navigate to "📁 Files" tab
2. Browse file tree
3. Click files for AI explanations
4. View purpose, functions, dependencies, and complexity

### Customize Experience
1. Press `Ctrl+K` or click ⚙️ icon
2. Adjust settings:
   - Toggle theme
   - Enable/disable animations
   - Configure auto-analyze
   - Manage notifications

---

## 📚 Documentation

### Comprehensive Guides
- **[FEATURES.md](FEATURES.md)** - Detailed feature documentation
- **[QUICK_START.md](QUICK_START.md)** - Step-by-step getting started guide
- **[TECHNICAL_SPECIFICATION.md](TECHNICAL_SPECIFICATION.md)** - Technical architecture
- **[IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)** - Implementation details
- **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** - Project organization

### Key Features Documentation

#### Theme System
- Light and dark modes
- Automatic persistence
- Smooth transitions
- CSS variable-based

#### Notification System
```javascript
import { notify } from './components/NotificationSystem';

notify('Success message', 'success', 3000);
notify('Error message', 'error', 5000);
notify('Warning message', 'warning', 4000);
notify('Info message', 'info', 2000);
```

#### Copy to Clipboard
```javascript
import { useCopyToClipboard } from './hooks/useCopyToClipboard';

const { copyToClipboard } = useCopyToClipboard();
copyToClipboard(content, 'Copied!');
```

---

## 🏗️ Architecture

### Frontend Structure
```
frontend/
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx          # Main dashboard with tabs
│   │   ├── UploadZone.jsx         # File upload interface
│   │   ├── FileExplorer.jsx       # File tree and explanations
│   │   ├── ThemeToggle.jsx        # Theme switcher
│   │   ├── NotificationSystem.jsx # Toast notifications
│   │   └── SettingsPanel.jsx      # Settings modal
│   ├── contexts/
│   │   └── ThemeContext.jsx       # Theme state management
│   ├── hooks/
│   │   └── useCopyToClipboard.js  # Copy functionality
│   ├── services/
│   │   └── api.js                 # API client
│   ├── App.jsx                    # Main app component
│   ├── main.jsx                   # Entry point
│   └── index.css                  # Global styles with themes
```

### Backend Structure
```
backend/
├── src/
│   ├── controllers/               # Request handlers
│   ├── services/                  # Business logic
│   ├── routes/                    # API routes
│   ├── middleware/                # Express middleware
│   ├── utils/                     # Utility functions
│   ├── cache/                     # Caching layer
│   └── config/                    # Configuration
├── uploads/                       # Temporary file storage
└── server.js                      # Express server
```

### Technology Stack

#### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Context API** - State management

#### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **IBM Bob AI** - AI analysis
- **Multer** - File uploads
- **Node-cache** - Caching

---

## 🔌 API Reference

### Upload Repository
```http
POST /api/upload
Content-Type: multipart/form-data

Body: { file: <zip-file> }
Response: { repositoryId, name, stats, technologies, structure }
```

### Fetch GitHub Repository
```http
POST /api/github/fetch
Content-Type: application/json

Body: { url: "https://github.com/user/repo" }
Response: { repositoryId, name, stats, technologies, structure }
```

### Analyze Repository
```http
POST /api/analysis/analyze
Content-Type: application/json

Body: { repositoryId: "uuid" }
Response: { analysis: { architecture, workflows, recommendations } }
```

### Generate Documentation
```http
POST /api/documentation/generate
Content-Type: application/json

Body: { repositoryId: "uuid" }
Response: { documentation: { readme, setup, architecture, onboarding } }
```

### Explain File
```http
POST /api/explanation/explain
Content-Type: application/json

Body: { repositoryId: "uuid", filePath: "src/app.js" }
Response: { explanation: { purpose, keyFunctions, dependencies, complexity, usage } }
```

---

## 🎨 Customization

### Theme Colors

**Dark Theme:**
```css
--bg-primary: #0f172a;
--bg-secondary: #1e293b;
--text-primary: rgba(255, 255, 255, 0.87);
--text-secondary: rgba(255, 255, 255, 0.6);
```

**Light Theme:**
```css
--bg-primary: #f8fafc;
--bg-secondary: #ffffff;
--text-primary: #0f172a;
--text-secondary: #475569;
```

### Settings Options
- **Animations**: Enable/disable smooth transitions
- **Compact Mode**: Reduce UI spacing
- **Auto-Analyze**: Analyze immediately after upload
- **Notifications**: Show/hide toast messages

---

## 🧪 Testing

### Run Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Manual Testing Checklist
- [ ] Upload ZIP file
- [ ] Fetch GitHub repository
- [ ] Run analysis
- [ ] Generate documentation
- [ ] Explain files
- [ ] Switch themes
- [ ] Use search and filters
- [ ] Export documentation
- [ ] Copy to clipboard
- [ ] Test keyboard shortcuts
- [ ] Check mobile responsiveness

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow existing code style
- Add tests for new features
- Update documentation
- Ensure all tests pass
- Use meaningful commit messages

---

## 🐛 Known Issues

- Analytics dashboard is placeholder (full implementation coming soon)
- Syntax highlighting not yet implemented (planned)
- File comparison feature planned for future release

---

## 🗺️ Roadmap

### v2.1 (Coming Soon)
- [ ] Code syntax highlighting with Prism.js
- [ ] Side-by-side file comparison
- [ ] Advanced analytics dashboard
- [ ] PDF export for documentation
- [ ] Collaboration features

### v2.2 (Planned)
- [ ] AI chat for code Q&A
- [ ] Version control integration
- [ ] Custom theme builder
- [ ] Plugin system
- [ ] Multi-language support

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **IBM Bob AI** - Powering the AI analysis
- **React Team** - Amazing UI framework
- **Tailwind CSS** - Beautiful styling system
- **Open Source Community** - Inspiration and support

---

## 📞 Support

- 📧 Email: support@repomind.ai
- 💬 Discord: [Join our community](https://discord.gg/repomind)
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/repomind-ai/issues)
- 📖 Docs: [Full Documentation](https://docs.repomind.ai)

---

## 🌟 Star History

If you find this project useful, please consider giving it a star! ⭐

---

<div align="center">

**Made with ❤️ by Bob**

Powered by IBM Bob AI | Built for Developers

[Website](https://repomind.ai) • [Documentation](FEATURES.md) • [Quick Start](QUICK_START.md)

</div>