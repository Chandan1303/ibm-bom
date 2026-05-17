import { useState } from 'react';
import { explainFile } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { notify } from './NotificationSystem';

export default function FileExplorer({ repository }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expandedDirs, setExpandedDirs] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const { theme } = useTheme();
  const { copyToClipboard } = useCopyToClipboard();

  const handleFileClick = async (file) => {
    setSelectedFile(file);
    setExplanation(null);
    setLoading(true);

    try {
      const result = await explainFile(repository.repositoryId, file.path);
      setExplanation(result.explanation);
      notify('File explanation loaded', 'success', 2000);
    } catch (error) {
      console.error('Failed to explain file:', error);
      setExplanation({ error: 'Failed to load explanation' });
      notify('Failed to load explanation', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleDirectory = (dir) => {
    const newExpanded = new Set(expandedDirs);
    if (newExpanded.has(dir)) {
      newExpanded.delete(dir);
    } else {
      newExpanded.add(dir);
    }
    setExpandedDirs(newExpanded);
  };

  // Organize files by directory
  const fileTree = {};
  repository.structure?.files?.forEach(file => {
    const parts = file.path.split('/');
    let current = fileTree;
    
    for (let i = 0; i < parts.length - 1; i++) {
      const dir = parts[i];
      if (!current[dir]) {
        current[dir] = { _files: [], _dirs: {} };
      }
      current = current[dir]._dirs;
    }
    
    const fileName = parts[parts.length - 1];
    if (!current._files) current._files = [];
    current._files.push(file);
  });

  const filterFiles = (files) => {
    if (!searchQuery) return files;
    return files.filter(file => 
      file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      file.path.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const renderTree = (tree, path = '') => {
    const dirs = Object.keys(tree).filter(k => k !== '_files' && k !== '_dirs');
    const files = filterFiles(tree._files || []);

    return (
      <div className="ml-4">
        {dirs.map(dir => {
          const fullPath = path ? `${path}/${dir}` : dir;
          const isExpanded = expandedDirs.has(fullPath);
          
          return (
            <div key={fullPath}>
              <div
                onClick={() => toggleDirectory(fullPath)}
                className={`flex items-center space-x-2 py-1 px-2 rounded cursor-pointer transition-colors ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-700/50' 
                    : 'hover:bg-gray-200/50'
                }`}
              >
                <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                  {isExpanded ? '📂' : '📁'}
                </span>
                <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                  {dir}
                </span>
              </div>
              {isExpanded && renderTree(tree[dir]._dirs, fullPath)}
            </div>
          );
        })}
        
        {files.map(file => (
          <div
            key={file.path}
            onClick={() => handleFileClick(file)}
            className={`flex items-center space-x-2 py-1 px-2 rounded cursor-pointer transition-colors ${
              selectedFile?.path === file.path 
                ? theme === 'dark' ? 'bg-gray-700' : 'bg-blue-100'
                : theme === 'dark' ? 'hover:bg-gray-700/50' : 'hover:bg-gray-200/50'
            }`}
          >
            <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>📄</span>
            <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
              {file.name}
            </span>
            <span className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
              {(file.size / 1024).toFixed(1)} KB
            </span>
          </div>
        ))}
      </div>
    );
  };

  const textColor = theme === 'dark' ? 'text-white' : 'text-gray-900';
  const secondaryTextColor = theme === 'dark' ? 'text-gray-400' : 'text-gray-600';
  const cardBg = theme === 'dark' ? 'bg-gray-900/50' : 'bg-white/80';
  const borderColor = theme === 'dark' ? 'border-gray-700' : 'border-gray-300';

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search files..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={`w-full px-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
            theme === 'dark'
              ? 'bg-gray-900/50 border-gray-700 text-white placeholder-gray-500'
              : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
          }`}
        />
        <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-xl">🔍</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* File Tree */}
        <div className={`${cardBg} p-4 rounded-lg border ${borderColor} max-h-[600px] overflow-y-auto`}>
          <h3 className={`text-lg font-bold ${textColor} mb-4 sticky top-0 ${cardBg} pb-2 flex items-center space-x-2`}>
            <span>📁</span>
            <span>File Structure</span>
          </h3>
          {renderTree(fileTree)}
        </div>

        {/* File Details */}
        <div className={`${cardBg} p-4 rounded-lg border ${borderColor} max-h-[600px] overflow-y-auto`}>
          {selectedFile ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className={`text-lg font-bold ${textColor} flex items-center space-x-2`}>
                    <span>📄</span>
                    <span>{selectedFile.name}</span>
                  </h3>
                  <p className={`text-sm ${secondaryTextColor}`}>{selectedFile.path}</p>
                </div>
                {explanation && !explanation.error && (
                  <button
                    onClick={() => copyToClipboard(JSON.stringify(explanation, null, 2), 'Explanation copied!')}
                    className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-semibold transition-all"
                  >
                    📋
                  </button>
                )}
              </div>

              {loading ? (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4 animate-spin">🔄</div>
                  <p className={secondaryTextColor}>Loading explanation...</p>
                </div>
              ) : explanation ? (
                <div className="space-y-4">
                  {explanation.error ? (
                    <div className={`p-4 rounded border ${
                      theme === 'dark' 
                        ? 'bg-red-900/50 border-red-700 text-red-200'
                        : 'bg-red-50 border-red-300 text-red-700'
                    }`}>
                      {explanation.error}
                    </div>
                  ) : (
                    <>
                      <div className={`p-4 rounded-xl border ${
                        theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'
                      }`}>
                        <h4 className={`font-semibold ${textColor} mb-2 flex items-center space-x-2`}>
                          <span>🎯</span>
                          <span>Purpose</span>
                        </h4>
                        <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                          {explanation.purpose}
                        </p>
                      </div>

                      {explanation.keyFunctions && explanation.keyFunctions.length > 0 && (
                        <div className={`p-4 rounded-xl border ${
                          theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'
                        }`}>
                          <h4 className={`font-semibold ${textColor} mb-2 flex items-center space-x-2`}>
                            <span>⚡</span>
                            <span>Key Functions</span>
                          </h4>
                          <ul className="space-y-2">
                            {explanation.keyFunctions.map((func, idx) => (
                              <li key={idx} className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                                • <code className="text-blue-400 bg-blue-900/20 px-2 py-1 rounded">
                                  {func.name}
                                </code>
                                {func.description && ` - ${func.description}`}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {explanation.dependencies && explanation.dependencies.length > 0 && (
                        <div className={`p-4 rounded-xl border ${
                          theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'
                        }`}>
                          <h4 className={`font-semibold ${textColor} mb-2 flex items-center space-x-2`}>
                            <span>📦</span>
                            <span>Dependencies</span>
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {explanation.dependencies.slice(0, 10).map((dep, idx) => (
                              <span
                                key={idx}
                                className="px-3 py-1 bg-green-600/20 text-green-300 rounded-lg text-sm font-semibold"
                              >
                                {dep.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {explanation.complexity && (
                        <div className={`p-4 rounded-xl border ${
                          theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'
                        }`}>
                          <h4 className={`font-semibold ${textColor} mb-2 flex items-center space-x-2`}>
                            <span>📊</span>
                            <span>Complexity</span>
                          </h4>
                          <span className={`px-4 py-2 rounded-full text-sm font-semibold inline-block ${
                            explanation.complexity === 'Low' 
                              ? 'bg-green-900/50 text-green-200 border border-green-700' :
                            explanation.complexity === 'Medium' 
                              ? 'bg-yellow-900/50 text-yellow-200 border border-yellow-700' :
                            'bg-red-900/50 text-red-200 border border-red-700'
                          }`}>
                            {explanation.complexity}
                          </span>
                        </div>
                      )}

                      {explanation.usage && (
                        <div className={`p-4 rounded-xl border ${
                          theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'
                        }`}>
                          <h4 className={`font-semibold ${textColor} mb-2 flex items-center space-x-2`}>
                            <span>💡</span>
                            <span>Usage Example</span>
                          </h4>
                          <pre className={`p-3 rounded text-sm overflow-x-auto ${
                            theme === 'dark' ? 'bg-gray-900 text-gray-300' : 'bg-white text-gray-700'
                          }`}>
                            {explanation.usage}
                          </pre>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ) : null}
            </>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">👈</div>
              <p className={`${secondaryTextColor} text-lg`}>
                Select a file to view its explanation
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Made with Bob
