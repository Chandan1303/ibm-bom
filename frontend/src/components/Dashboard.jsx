import { useState } from 'react';
import { analyzeRepository, generateDocumentation } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { notify } from './NotificationSystem';
import FileExplorer from './FileExplorer';
import MermaidDiagram from './MermaidDiagram';
import AnalyticsDashboard from './AnalyticsDashboard';
import RepoChatbot from './RepoChatbot';
import RepoScore from './RepoScore';
import {
  generateArchitectureDiagram,
  generateSystemDiagram,
  generateDataFlowDiagram,
  generateSequenceDiagram
} from '../utils/diagramGenerator';

export default function Dashboard({ repository }) {
  const [analysis, setAnalysis] = useState(null);
  const [documentation, setDocumentation] = useState(null);
  const [loading, setLoading] = useState({ analysis: false, docs: false });
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const { theme } = useTheme();
  const { copyToClipboard } = useCopyToClipboard();

  const handleAnalyze = async () => {
    setLoading({ ...loading, analysis: true });
    try {
      const result = await analyzeRepository(repository.repositoryId);
      setAnalysis(result.analysis);
      notify('Analysis completed successfully!', 'success');
    } catch (error) {
      console.error('Analysis failed:', error);
      notify('Analysis failed. Please try again.', 'error');
    } finally {
      setLoading({ ...loading, analysis: false });
    }
  };

  const handleGenerateDocs = async () => {
    setLoading({ ...loading, docs: true });
    try {
      const result = await generateDocumentation(repository.repositoryId);
      setDocumentation(result.documentation);
      setActiveTab('docs');
      notify('Documentation generated successfully!', 'success');
    } catch (error) {
      console.error('Documentation generation failed:', error);
      notify('Documentation generation failed. Please try again.', 'error');
    } finally {
      setLoading({ ...loading, docs: false });
    }
  };

  const handleExport = (content, filename) => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify(`Exported ${filename}`, 'success');
  };

  const filteredTechnologies = () => {
    if (filterType === 'all') {
      return [
        ...(repository.technologies?.languages || []).map(t => ({ name: t, type: 'language' })),
        ...(repository.technologies?.tools || []).map(t => ({ name: t, type: 'tool' }))
      ];
    }
    if (filterType === 'languages') {
      return (repository.technologies?.languages || []).map(t => ({ name: t, type: 'language' }));
    }
    return (repository.technologies?.tools || []).map(t => ({ name: t, type: 'tool' }));
  };

  const textColor = theme === 'dark' ? 'text-white' : 'text-gray-900';
  const secondaryTextColor = theme === 'dark' ? 'text-gray-400' : 'text-gray-600';
  const cardBg = theme === 'dark' ? 'glass' : 'bg-white/80 backdrop-blur-lg';

  return (
    <>
    <div className="max-w-7xl mx-auto px-4 animate-slide-in-up">
      {/* Repository Header */}
      <div className={`${cardBg} rounded-3xl p-8 mb-8 border-2 shadow-2xl hover-lift`}>
        <div className="flex flex-col md:flex-row items-start justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-3">
              <span className="text-5xl animate-float">📦</span>
              <h2 className={`text-4xl font-bold gradient-text`}>{repository.name}</h2>
            </div>
            <div className={`flex items-center space-x-2 ${secondaryTextColor} text-sm flex-wrap gap-2`}>
              <span className={`px-3 py-1 rounded-full font-mono ${
                theme === 'dark' ? 'bg-gray-700/50' : 'bg-gray-200'
              }`}>
                {repository.repositoryId}
              </span>
              <span className={secondaryTextColor}>•</span>
              <span className="text-green-500 flex items-center space-x-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span>Active</span>
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleAnalyze}
              disabled={loading.analysis}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl hover:shadow-2xl transform hover:scale-105 disabled:transform-none flex items-center space-x-2"
            >
              <span className={loading.analysis ? 'animate-spin' : ''}>
                {loading.analysis ? '🔄' : '🔍'}
              </span>
              <span>{loading.analysis ? 'Analyzing...' : 'Analyze Repository'}</span>
            </button>
            <button
              onClick={handleGenerateDocs}
              disabled={loading.docs}
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl hover:shadow-2xl transform hover:scale-105 disabled:transform-none flex items-center space-x-2"
            >
              <span className={loading.docs ? 'animate-spin' : ''}>
                {loading.docs ? '🔄' : '📚'}
              </span>
              <span>{loading.docs ? 'Generating...' : 'Generate Docs'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className={`${cardBg} p-6 rounded-2xl border-2 hover-lift group cursor-pointer`}>
          <div className="text-4xl mb-3 transform group-hover:scale-110 transition-transform">📁</div>
          <h3 className={`text-sm font-bold uppercase tracking-wider mb-2 ${secondaryTextColor}`}>Total Files</h3>
          <p className={`text-4xl font-bold ${textColor}`}>
            {repository.stats?.totalFiles || 0}
          </p>
          <div className="mt-2 h-1 bg-gradient-to-r from-blue-500 to-transparent rounded-full"></div>
        </div>

        <div className={`${cardBg} p-6 rounded-2xl border-2 hover-lift group cursor-pointer`}>
          <div className="text-4xl mb-3 transform group-hover:scale-110 transition-transform">💻</div>
          <h3 className={`text-sm font-bold uppercase tracking-wider mb-2 ${secondaryTextColor}`}>Languages</h3>
          <p className={`text-4xl font-bold ${textColor}`}>
            {repository.technologies?.languages?.length || 0}
          </p>
          <div className="mt-2 h-1 bg-gradient-to-r from-purple-500 to-transparent rounded-full"></div>
        </div>

        <div className={`${cardBg} p-6 rounded-2xl border-2 hover-lift group cursor-pointer`}>
          <div className="text-4xl mb-3 transform group-hover:scale-110 transition-transform">📦</div>
          <h3 className={`text-sm font-bold uppercase tracking-wider mb-2 ${secondaryTextColor}`}>Repository Size</h3>
          <p className={`text-4xl font-bold ${textColor}`}>
            {((repository.stats?.totalSize || 0) / 1024).toFixed(0)} KB
          </p>
          <div className="mt-2 h-1 bg-gradient-to-r from-green-500 to-transparent rounded-full"></div>
        </div>

        <div className={`${cardBg} p-6 rounded-2xl border-2 hover-lift group cursor-pointer`}>
          <div className="text-4xl mb-3 transform group-hover:scale-110 transition-transform">📂</div>
          <h3 className={`text-sm font-bold uppercase tracking-wider mb-2 ${secondaryTextColor}`}>Directories</h3>
          <p className={`text-4xl font-bold ${textColor}`}>
            {repository.stats?.totalDirectories || 0}
          </p>
          <div className="mt-2 h-1 bg-gradient-to-r from-pink-500 to-transparent rounded-full"></div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className={`${cardBg} rounded-2xl p-4 mb-6 border-2 flex flex-col md:flex-row gap-4`}>
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search technologies, files, or content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full px-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
              theme === 'dark'
                ? 'bg-gray-900/50 border-gray-600 text-white placeholder-gray-500'
                : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
            }`}
          />
          <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-xl">🔍</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilterType('all')}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              filterType === 'all'
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                : theme === 'dark'
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilterType('languages')}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              filterType === 'languages'
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                : theme === 'dark'
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Languages
          </button>
          <button
            onClick={() => setFilterType('tools')}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              filterType === 'tools'
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                : theme === 'dark'
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Tools
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className={`${cardBg} rounded-t-2xl border-2 border-b-0 overflow-hidden`}>
        <div className={`flex space-x-2 p-3 ${
          theme === 'dark' ? 'bg-gradient-to-r from-slate-800/50 to-slate-900/50' : 'bg-gradient-to-r from-gray-100 to-gray-200'
        }`}>
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-8 py-4 rounded-xl font-bold transition-all duration-300 flex items-center space-x-2 ${
              activeTab === 'overview'
                ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg transform scale-105'
                : theme === 'dark'
                ? 'text-gray-400 hover:text-white hover:bg-white/5'
                : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
            }`}
          >
            <span className="text-xl">📊</span>
            <span>Overview</span>
          </button>
          <button
            onClick={() => setActiveTab('files')}
            className={`px-8 py-4 rounded-xl font-bold transition-all duration-300 flex items-center space-x-2 ${
              activeTab === 'files'
                ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg transform scale-105'
                : theme === 'dark'
                ? 'text-gray-400 hover:text-white hover:bg-white/5'
                : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
            }`}
          >
            <span className="text-xl">📁</span>
            <span>Files</span>
          </button>
          <button
            onClick={() => setActiveTab('docs')}
            className={`px-8 py-4 rounded-xl font-bold transition-all duration-300 flex items-center space-x-2 ${
              activeTab === 'docs'
                ? 'bg-gradient-to-r from-green-600 to-green-500 text-white shadow-lg transform scale-105'
                : theme === 'dark'
                ? 'text-gray-400 hover:text-white hover:bg-white/5'
                : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
            }`}
          >
            <span className="text-xl">📚</span>
            <span>Documentation</span>
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-8 py-4 rounded-xl font-bold transition-all duration-300 flex items-center space-x-2 ${
              activeTab === 'analytics'
                ? 'bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-lg transform scale-105'
                : theme === 'dark'
                ? 'text-gray-400 hover:text-white hover:bg-white/5'
                : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
            }`}
          >
            <span className="text-xl">📈</span>
            <span>Analytics</span>
          </button>
          <button
            onClick={() => setActiveTab('score')}
            className={`px-8 py-4 rounded-xl font-bold transition-all duration-300 flex items-center space-x-2 ${
              activeTab === 'score'
                ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-lg transform scale-105'
                : theme === 'dark'
                ? 'text-gray-400 hover:text-white hover:bg-white/5'
                : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
            }`}
          >
            <span className="text-xl">🏆</span>
            <span>Score</span>
            {analysis?.score && (
              <span className="ml-1 text-xs font-bold px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: analysis.score.overall >= 80 ? 'rgba(34,197,94,0.2)' : analysis.score.overall >= 60 ? 'rgba(59,130,246,0.2)' : 'rgba(245,158,11,0.2)',
                  color: analysis.score.overall >= 80 ? '#22c55e' : analysis.score.overall >= 60 ? '#3b82f6' : '#f59e0b'
                }}>
                {analysis.score.overall}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className={`${cardBg} rounded-b-2xl border-2 border-t-0 p-8 min-h-[500px]`}>
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fade-in">
            {/* Technologies */}
            <div className={`${cardBg} p-6 rounded-2xl border`}>
              <h3 className={`text-2xl font-bold ${textColor} mb-6 flex items-center space-x-2`}>
                <span className="text-3xl">🛠️</span>
                <span>Technologies Detected</span>
              </h3>
              <div className="flex flex-wrap gap-3">
                {filteredTechnologies()
                  .filter(tech => tech.name.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((tech, idx) => (
                    <span
                      key={tech.name}
                      className="px-4 py-2 rounded-lg font-semibold text-sm hover:scale-105 transition-transform cursor-pointer"
                      style={{
                        backgroundColor: tech.type === 'language'
                          ? 'var(--accent-subtle)'
                          : 'rgba(139, 92, 246, 0.12)',
                        color: tech.type === 'language'
                          ? 'var(--accent)'
                          : '#8b5cf6',
                        border: tech.type === 'language'
                          ? '1px solid var(--accent-subtle)'
                          : '1px solid rgba(139, 92, 246, 0.2)',
                        animationDelay: `${idx * 0.1}s`
                      }}
                    >
                      {tech.type === 'language' ? '💻' : '🔧'} {tech.name}
                    </span>
                  ))}
              </div>
            </div>

            {/* Visual Architecture Diagrams */}
            {analysis && (
              <div className={`${cardBg} p-8 rounded-2xl border animate-slide-in-up`}>
                <h3 className={`text-2xl font-bold ${textColor} mb-6 flex items-center space-x-2`}>
                  <span className="text-3xl">🎨</span>
                  <span>Architecture Visualizations</span>
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* System Architecture Diagram */}
                  <div className={`p-6 rounded-xl border ${
                    theme === 'dark' ? 'bg-gradient-to-r from-slate-800/50 to-slate-900/50' : 'bg-gradient-to-r from-gray-50 to-gray-100'
                  }`}>
                    <MermaidDiagram
                      chart={generateSystemDiagram(repository.technologies, repository)}
                      title="🏗️ Tech Stack"
                    />
                  </div>

                  {/* Data Flow Diagram */}
                  <div className={`p-6 rounded-xl border ${
                    theme === 'dark' ? 'bg-gradient-to-r from-slate-800/50 to-slate-900/50' : 'bg-gradient-to-r from-gray-50 to-gray-100'
                  }`}>
                    <MermaidDiagram
                      chart={generateDataFlowDiagram(repository)}
                      title="🔄 Data Flow"
                    />
                  </div>

                  {/* Architecture Flow */}
                  <div className={`p-6 rounded-xl border ${
                    theme === 'dark' ? 'bg-gradient-to-r from-slate-800/50 to-slate-900/50' : 'bg-gradient-to-r from-gray-50 to-gray-100'
                  }`}>
                    <MermaidDiagram
                      chart={generateArchitectureDiagram(analysis, repository)}
                      title="📐 Folder Structure"
                    />
                  </div>

                  {/* Sequence Diagram */}
                  <div className={`p-6 rounded-xl border ${
                    theme === 'dark' ? 'bg-gradient-to-r from-slate-800/50 to-slate-900/50' : 'bg-gradient-to-r from-gray-50 to-gray-100'
                  }`}>
                    <MermaidDiagram
                      chart={generateSequenceDiagram(repository)}
                      title="📊 Module Interaction"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Analysis Results */}
            {analysis && (
              <div className={`${cardBg} p-8 rounded-2xl border animate-slide-in-up`}>
                <h3 className={`text-2xl font-bold ${textColor} mb-6 flex items-center space-x-2`}>
                  <span className="text-3xl">🔍</span>
                  <span>Analysis Results</span>
                </h3>
                <div className="space-y-6">
                  <div className={`p-6 rounded-xl border ${
                    theme === 'dark' ? 'bg-gradient-to-r from-slate-800/50 to-slate-900/50' : 'bg-gradient-to-r from-gray-50 to-gray-100'
                  }`}>
                    <h4 className={`text-xl font-bold ${textColor} mb-3 flex items-center space-x-2`}>
                      <span>🏗️</span>
                      <span>Architecture</span>
                    </h4>
                    <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>{analysis.architecture}</p>
                  </div>
                  
                  {analysis.workflows && analysis.workflows.length > 0 && (
                    <div className={`p-6 rounded-xl border ${
                      theme === 'dark' ? 'bg-gradient-to-r from-slate-800/50 to-slate-900/50' : 'bg-gradient-to-r from-gray-50 to-gray-100'
                    }`}>
                      <h4 className={`text-xl font-bold ${textColor} mb-4 flex items-center space-x-2`}>
                        <span>⚙️</span>
                        <span>Workflows</span>
                      </h4>
                      <ul className="space-y-4">
                        {analysis.workflows.map((workflow, idx) => (
                          <li key={idx} className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                            <strong className={`${textColor} text-lg flex items-center space-x-2 mb-2`}>
                              <span style={{ color: 'var(--accent)' }}>▶</span>
                              <span>{workflow.name}</span>
                            </strong>
                            <ul className="ml-8 space-y-2">
                              {workflow.steps.map((step, stepIdx) => (
                                <li key={stepIdx} className={`flex items-start space-x-2 ${
                                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                                }`}>
                                  <span style={{ color: '#8b5cf6' }} className="mt-1">•</span>
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ul>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {analysis.recommendations && analysis.recommendations.length > 0 && (
                    <div className={`p-6 rounded-xl border-2 ${
                      theme === 'dark' 
                        ? 'bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border-yellow-500/30'
                        : 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-400/50'
                    }`}>
                      <h4 className={`text-xl font-bold ${textColor} mb-4 flex items-center space-x-2`}>
                        <span>💡</span>
                        <span>Recommendations</span>
                      </h4>
                      <ul className="space-y-3">
                        {analysis.recommendations.map((rec, idx) => (
                          <li key={idx} className={`flex items-start space-x-3 ${
                            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                          }`}>
                            <span className="text-yellow-500 text-xl">✓</span>
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {!analysis && (
              <div className={`text-center py-20 ${cardBg} rounded-2xl border`}>
                <div className="text-8xl mb-6 animate-float">🔍</div>
                <h3 className={`text-2xl font-bold ${textColor} mb-3`}>Ready to Analyze</h3>
                <p className={`${secondaryTextColor} text-lg mb-6`}>
                  Click the "Analyze Repository" button above to get AI-powered insights
                </p>
                <div className={`flex justify-center space-x-4 text-sm ${secondaryTextColor}`}>
                  <span>✓ Architecture Analysis</span>
                  <span>•</span>
                  <span>✓ Workflow Detection</span>
                  <span>•</span>
                  <span>✓ Best Practices</span>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'files' && (
          <FileExplorer repository={repository} />
        )}

        {activeTab === 'docs' && (
          <div className="space-y-8 animate-fade-in">
            {documentation ? (
              <>
                {['readme', 'setup', 'architecture', 'onboarding'].map((docType, idx) => (
                  <div key={docType} className={`${cardBg} p-8 rounded-2xl border hover-lift`}>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className={`text-2xl font-bold ${textColor} flex items-center space-x-2`}>
                        <span className="text-3xl">
                          {docType === 'readme' ? '📄' : docType === 'setup' ? '⚙️' : docType === 'architecture' ? '🏗️' : '🎓'}
                        </span>
                        <span>{docType.charAt(0).toUpperCase() + docType.slice(1)}</span>
                      </h3>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyToClipboard(documentation[docType], `${docType} copied!`)}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-semibold transition-all"
                        >
                          📋 Copy
                        </button>
                        <button
                          onClick={() => handleExport(documentation[docType], `${docType}.md`)}
                          className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg text-sm font-semibold transition-all"
                        >
                          💾 Export
                        </button>
                      </div>
                    </div>
                    <div className={`p-6 rounded-xl border overflow-x-auto ${
                      theme === 'dark' ? 'bg-slate-900/50' : 'bg-gray-50'
                    }`}>
                      <pre className={`whitespace-pre-wrap font-mono text-sm leading-relaxed ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        {documentation[docType]}
                      </pre>
                    </div>
                  </div>
                ))}

                <div className={`${cardBg} p-6 rounded-2xl border-2 ${
                  theme === 'dark' ? 'border-green-500/30 bg-green-900/10' : 'border-green-400/50 bg-green-50'
                }`}>
                  <div className="flex items-center space-x-3">
                    <span className="text-3xl">✅</span>
                    <div>
                      <h4 className={`text-lg font-bold ${textColor}`}>Documentation Generated Successfully!</h4>
                      <p className={secondaryTextColor}>All documentation sections are ready to use.</p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className={`text-center py-20 ${cardBg} rounded-2xl border`}>
                <div className="text-8xl mb-6 animate-float">📚</div>
                <h3 className={`text-2xl font-bold ${textColor} mb-3`}>Generate Documentation</h3>
                <p className={`${secondaryTextColor} text-lg mb-6`}>
                  Click the "Generate Docs" button above to create comprehensive documentation
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto text-sm">
                  {['📄 README', '⚙️ Setup Guide', '🏗️ Architecture', '🎓 Onboarding'].map((item, idx) => (
                    <div key={idx} className={`${cardBg} p-4 rounded-xl border`}>
                      <div className="text-2xl mb-2">{item.split(' ')[0]}</div>
                      <div className={`${textColor} font-semibold`}>{item.split(' ').slice(1).join(' ')}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard repository={repository} analysis={analysis} />
        )}

        {activeTab === 'score' && (
          <div className="animate-fade-in">
            {analysis?.score ? (
              <RepoScore analysis={analysis} />
            ) : (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🏆</div>
                <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Repository Score</h3>
                <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
                  Run "Analyze Repository" to get your repo's health score, improvement suggestions, and strengths.
                </p>
                <div className="flex justify-center gap-6 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <span>📊 Overall Score</span>
                  <span>·</span>
                  <span>💡 Improvements</span>
                  <span>·</span>
                  <span>✅ Strengths</span>
                  <span>·</span>
                  <span>📈 Breakdown</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>

    {/* Floating AI Chatbot */}
    <RepoChatbot repository={repository} />
  </>
  );
}

// Made with Bob
