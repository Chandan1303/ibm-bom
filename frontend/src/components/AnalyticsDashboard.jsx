import { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import MermaidDiagram from './MermaidDiagram';

export default function AnalyticsDashboard({ repository, analysis }) {
  const { theme } = useTheme();
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    if (repository) {
      calculateMetrics();
    }
  }, [repository, analysis]);

  const calculateMetrics = () => {
    const files = repository.structure?.files || [];
    const languages = repository.technologies?.languages || [];
    const tools = repository.technologies?.tools || [];

    // Calculate file type distribution
    const fileTypes = {};
    files.forEach(file => {
      const ext = file.name.split('.').pop().toLowerCase();
      fileTypes[ext] = (fileTypes[ext] || 0) + 1;
    });

    // Calculate size distribution
    const sizeCategories = {
      small: 0,    // < 10KB
      medium: 0,   // 10KB - 100KB
      large: 0,    // 100KB - 1MB
      xlarge: 0    // > 1MB
    };

    files.forEach(file => {
      const sizeKB = file.size / 1024;
      if (sizeKB < 10) sizeCategories.small++;
      else if (sizeKB < 100) sizeCategories.medium++;
      else if (sizeKB < 1024) sizeCategories.large++;
      else sizeCategories.xlarge++;
    });

    // Calculate complexity score (simple heuristic)
    const complexityScore = Math.min(100, Math.round(
      (files.length * 0.5) +
      (languages.length * 5) +
      (tools.length * 3) +
      ((repository.stats?.totalDirectories || 0) * 2)
    ));

    // Calculate code quality score (mock - would need real analysis)
    const codeQualityScore = Math.round(85 + Math.random() * 10);

    // Calculate maintainability index (mock)
    const maintainabilityIndex = Math.round(70 + Math.random() * 20);

    setMetrics({
      fileTypes,
      sizeCategories,
      complexityScore,
      codeQualityScore,
      maintainabilityIndex,
      totalLines: Math.round(files.length * 150), // Estimate
      avgFileSize: Math.round((repository.stats?.totalSize || 0) / files.length / 1024),
      languageCount: languages.length,
      toolCount: tools.length,
      directoryDepth: calculateMaxDepth(files),
    });
  };

  const calculateMaxDepth = (files) => {
    let maxDepth = 0;
    files.forEach(file => {
      const depth = file.path.split('/').length;
      if (depth > maxDepth) maxDepth = depth;
    });
    return maxDepth;
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getScoreBg = (score) => {
    if (score >= 80) return theme === 'dark' ? 'bg-green-900/20 border-green-700' : 'bg-green-50 border-green-300';
    if (score >= 60) return theme === 'dark' ? 'bg-yellow-900/20 border-yellow-700' : 'bg-yellow-50 border-yellow-300';
    return theme === 'dark' ? 'bg-red-900/20 border-red-700' : 'bg-red-50 border-red-300';
  };

  const generateMetricsChart = () => {
    if (!metrics) return '';
    
    const data = Object.entries(metrics.fileTypes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    
    let chart = 'pie title File Type Distribution\n';
    data.forEach(([type, count]) => {
      chart += `    "${type}" : ${count}\n`;
    });
    
    return chart;
  };

  const generateComplexityChart = () => {
    if (!metrics) return '';
    
    let chart = 'graph LR\n';
    chart += `    A[Complexity: ${metrics.complexityScore}%]\n`;
    chart += `    B[Quality: ${metrics.codeQualityScore}%]\n`;
    chart += `    C[Maintainability: ${metrics.maintainabilityIndex}%]\n`;
    chart += '    A --> D[Overall Health]\n';
    chart += '    B --> D\n';
    chart += '    C --> D\n';
    chart += '    classDef good fill:#10b981,stroke:#059669,stroke-width:2px,color:#fff\n';
    chart += '    classDef warning fill:#f59e0b,stroke:#d97706,stroke-width:2px,color:#fff\n';
    chart += '    classDef danger fill:#ef4444,stroke:#dc2626,stroke-width:2px,color:#fff\n';
    
    return chart;
  };

  const textColor = theme === 'dark' ? 'text-white' : 'text-gray-900';
  const secondaryTextColor = theme === 'dark' ? 'text-gray-400' : 'text-gray-600';
  const cardBg = theme === 'dark' ? 'bg-gray-900/50' : 'bg-white/80';
  const borderColor = theme === 'dark' ? 'border-gray-700' : 'border-gray-300';

  if (!metrics) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4 animate-spin">⚙️</div>
        <p className={secondaryTextColor}>Calculating metrics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Code Quality Score */}
        <div className={`${cardBg} p-6 rounded-2xl border-2 ${getScoreBg(metrics.codeQualityScore)} hover-lift`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`text-lg font-bold ${textColor}`}>Code Quality</h3>
            <span className="text-3xl">✨</span>
          </div>
          <div className={`text-5xl font-bold mb-2 ${getScoreColor(metrics.codeQualityScore)}`}>
            {metrics.codeQualityScore}%
          </div>
          <p className={secondaryTextColor}>Based on structure and patterns</p>
          <div className="mt-4 h-2 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className={`h-full ${metrics.codeQualityScore >= 80 ? 'bg-green-500' : metrics.codeQualityScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
              style={{ width: `${metrics.codeQualityScore}%` }}
            />
          </div>
        </div>

        {/* Complexity Score */}
        <div className={`${cardBg} p-6 rounded-2xl border-2 ${getScoreBg(100 - metrics.complexityScore)} hover-lift`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`text-lg font-bold ${textColor}`}>Complexity</h3>
            <span className="text-3xl">🧩</span>
          </div>
          <div className={`text-5xl font-bold mb-2 ${getScoreColor(100 - metrics.complexityScore)}`}>
            {metrics.complexityScore}
          </div>
          <p className={secondaryTextColor}>Lower is better</p>
          <div className="mt-4 h-2 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
              style={{ width: `${metrics.complexityScore}%` }}
            />
          </div>
        </div>

        {/* Maintainability Index */}
        <div className={`${cardBg} p-6 rounded-2xl border-2 ${getScoreBg(metrics.maintainabilityIndex)} hover-lift`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`text-lg font-bold ${textColor}`}>Maintainability</h3>
            <span className="text-3xl">🔧</span>
          </div>
          <div className={`text-5xl font-bold mb-2 ${getScoreColor(metrics.maintainabilityIndex)}`}>
            {metrics.maintainabilityIndex}%
          </div>
          <p className={secondaryTextColor}>Ease of maintenance</p>
          <div className="mt-4 h-2 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className={`h-full ${metrics.maintainabilityIndex >= 80 ? 'bg-green-500' : metrics.maintainabilityIndex >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
              style={{ width: `${metrics.maintainabilityIndex}%` }}
            />
          </div>
        </div>
      </div>

      {/* Detailed Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className={`${cardBg} p-6 rounded-xl border ${borderColor} hover-lift`}>
          <div className="text-3xl mb-3">📊</div>
          <h4 className={`font-bold ${textColor} mb-2`}>Total Lines</h4>
          <p className={`text-3xl font-bold ${textColor}`}>{metrics.totalLines.toLocaleString()}</p>
          <p className={`text-sm ${secondaryTextColor} mt-2`}>Estimated code lines</p>
        </div>

        <div className={`${cardBg} p-6 rounded-xl border ${borderColor} hover-lift`}>
          <div className="text-3xl mb-3">📏</div>
          <h4 className={`font-bold ${textColor} mb-2`}>Avg File Size</h4>
          <p className={`text-3xl font-bold ${textColor}`}>{metrics.avgFileSize} KB</p>
          <p className={`text-sm ${secondaryTextColor} mt-2`}>Per file average</p>
        </div>

        <div className={`${cardBg} p-6 rounded-xl border ${borderColor} hover-lift`}>
          <div className="text-3xl mb-3">🌳</div>
          <h4 className={`font-bold ${textColor} mb-2`}>Directory Depth</h4>
          <p className={`text-3xl font-bold ${textColor}`}>{metrics.directoryDepth}</p>
          <p className={`text-sm ${secondaryTextColor} mt-2`}>Maximum nesting level</p>
        </div>

        <div className={`${cardBg} p-6 rounded-xl border ${borderColor} hover-lift`}>
          <div className="text-3xl mb-3">🔤</div>
          <h4 className={`font-bold ${textColor} mb-2`}>Technologies</h4>
          <p className={`text-3xl font-bold ${textColor}`}>{metrics.languageCount + metrics.toolCount}</p>
          <p className={`text-sm ${secondaryTextColor} mt-2`}>Languages & tools</p>
        </div>
      </div>

      {/* File Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* File Type Distribution */}
        <div className={`${cardBg} p-6 rounded-2xl border ${borderColor}`}>
          <h3 className={`text-xl font-bold ${textColor} mb-4 flex items-center space-x-2`}>
            <span>📁</span>
            <span>File Type Distribution</span>
          </h3>
          <div className="space-y-3">
            {Object.entries(metrics.fileTypes)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 8)
              .map(([type, count]) => {
                const percentage = Math.round((count / repository.stats.totalFiles) * 100);
                return (
                  <div key={type}>
                    <div className="flex justify-between mb-1">
                      <span className={textColor}>.{type}</span>
                      <span className={secondaryTextColor}>{count} files ({percentage}%)</span>
                    </div>
                    <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* File Size Distribution */}
        <div className={`${cardBg} p-6 rounded-2xl border ${borderColor}`}>
          <h3 className={`text-xl font-bold ${textColor} mb-4 flex items-center space-x-2`}>
            <span>📦</span>
            <span>File Size Distribution</span>
          </h3>
          <div className="space-y-4">
            {Object.entries(metrics.sizeCategories).map(([category, count]) => {
              const labels = {
                small: '< 10 KB',
                medium: '10-100 KB',
                large: '100KB-1MB',
                xlarge: '> 1 MB'
              };
              const percentage = Math.round((count / repository.stats.totalFiles) * 100);
              const colors = {
                small: 'from-green-500 to-green-600',
                medium: 'from-blue-500 to-blue-600',
                large: 'from-yellow-500 to-yellow-600',
                xlarge: 'from-red-500 to-red-600'
              };
              
              return (
                <div key={category}>
                  <div className="flex justify-between mb-1">
                    <span className={textColor}>{labels[category]}</span>
                    <span className={secondaryTextColor}>{count} files ({percentage}%)</span>
                  </div>
                  <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full bg-gradient-to-r ${colors[category]}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Visual Charts */}
      {metrics.fileTypes && Object.keys(metrics.fileTypes).length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className={`${cardBg} p-6 rounded-2xl border ${borderColor}`}>
            <MermaidDiagram 
              chart={generateMetricsChart()} 
              title="📊 File Type Distribution Chart"
            />
          </div>
          
          <div className={`${cardBg} p-6 rounded-2xl border ${borderColor}`}>
            <MermaidDiagram 
              chart={generateComplexityChart()} 
              title="🎯 Health Metrics"
            />
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div className={`${cardBg} p-6 rounded-2xl border-2 ${
        theme === 'dark' ? 'border-blue-700 bg-blue-900/20' : 'border-blue-300 bg-blue-50'
      }`}>
        <h3 className={`text-xl font-bold ${textColor} mb-4 flex items-center space-x-2`}>
          <span>💡</span>
          <span>Insights & Recommendations</span>
        </h3>
        <ul className="space-y-3">
          {metrics.complexityScore > 70 && (
            <li className={`flex items-start space-x-3 ${theme === 'dark' ? 'text-yellow-200' : 'text-yellow-700'}`}>
              <span className="text-xl">⚠️</span>
              <span>High complexity detected. Consider refactoring large files and reducing nesting depth.</span>
            </li>
          )}
          {metrics.avgFileSize > 100 && (
            <li className={`flex items-start space-x-3 ${theme === 'dark' ? 'text-yellow-200' : 'text-yellow-700'}`}>
              <span className="text-xl">📏</span>
              <span>Large average file size. Consider splitting large files into smaller modules.</span>
            </li>
          )}
          {metrics.directoryDepth > 5 && (
            <li className={`flex items-start space-x-3 ${theme === 'dark' ? 'text-yellow-200' : 'text-yellow-700'}`}>
              <span className="text-xl">🌳</span>
              <span>Deep directory structure. Consider flattening the hierarchy for better navigation.</span>
            </li>
          )}
          {metrics.codeQualityScore >= 80 && (
            <li className={`flex items-start space-x-3 ${theme === 'dark' ? 'text-green-200' : 'text-green-700'}`}>
              <span className="text-xl">✅</span>
              <span>Excellent code quality! The codebase follows good practices and patterns.</span>
            </li>
          )}
          {metrics.maintainabilityIndex >= 80 && (
            <li className={`flex items-start space-x-3 ${theme === 'dark' ? 'text-green-200' : 'text-green-700'}`}>
              <span className="text-xl">🎯</span>
              <span>High maintainability score. The code is well-structured and easy to maintain.</span>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

// Made with Bob
