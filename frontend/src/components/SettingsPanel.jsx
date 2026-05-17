import { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';

export default function SettingsPanel({ isOpen, onClose }) {
  const { theme } = useTheme();
  const [settings, setSettings] = useState({
    autoAnalyze: false,
    notifications: true,
    animations: true,
    compactMode: false,
  });

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    localStorage.setItem(`setting_${key}`, JSON.stringify(value));
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in ${
      theme === 'dark' ? 'bg-black/50' : 'bg-gray-900/30'
    }`}>
      <div className={`glass rounded-3xl border-2 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-hard animate-scale-in ${
        theme === 'dark' ? 'border-dark-700' : 'border-gray-200'
      }`}>
        {/* Professional Header */}
        <div className={`sticky top-0 glass border-b p-6 flex items-center justify-between ${
          theme === 'dark' ? 'border-dark-700' : 'border-gray-200'
        }`}>
          <div className="flex items-center space-x-3">
            <span className="text-4xl animate-float">⚙️</span>
            <h2 className="text-3xl font-bold gradient-text tracking-tight">Settings</h2>
          </div>
          <button
            onClick={onClose}
            className={`transition-all p-3 rounded-xl hover:scale-105 active:scale-95 ${
              theme === 'dark'
                ? 'text-gray-400 hover:text-white hover:bg-white/10'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <span className="text-2xl">✕</span>
          </button>
        </div>

        {/* Professional Content */}
        <div className="p-8 space-y-8">
          {/* Appearance Section */}
          <div className="space-y-5">
            <h3 className={`text-2xl font-bold flex items-center space-x-3 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              <span>🎨</span>
              <span>Appearance</span>
            </h3>
            <div className="space-y-4">
              <div className={`flex items-center justify-between p-5 glass rounded-2xl border-2 shadow-soft ${
                theme === 'dark' ? 'border-dark-700' : 'border-gray-200'
              }`}>
                <div>
                  <p className={`font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Current Theme
                  </p>
                  <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                  </p>
                </div>
                <div className="px-5 py-2.5 bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl text-white font-bold shadow-medium">
                  {theme === 'dark' ? '🌙 Dark' : '☀️ Light'}
                </div>
              </div>

              <div className={`flex items-center justify-between p-5 glass rounded-2xl border-2 shadow-soft ${
                theme === 'dark' ? 'border-dark-700' : 'border-gray-200'
              }`}>
                <div>
                  <p className={`font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Animations
                  </p>
                  <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Enable smooth transitions and effects
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.animations}
                    onChange={(e) => handleSettingChange('animations', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className={`w-14 h-7 rounded-full peer peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-500/30 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-6 after:w-6 after:transition-all shadow-inner ${
                    theme === 'dark'
                      ? 'bg-gray-700 peer-checked:bg-primary-600'
                      : 'bg-gray-300 peer-checked:bg-primary-500'
                  }`}></div>
                </label>
              </div>

              <div className={`flex items-center justify-between p-5 glass rounded-2xl border-2 shadow-soft ${
                theme === 'dark' ? 'border-dark-700' : 'border-gray-200'
              }`}>
                <div>
                  <p className={`font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Compact Mode
                  </p>
                  <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Reduce spacing for more content
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.compactMode}
                    onChange={(e) => handleSettingChange('compactMode', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className={`w-14 h-7 rounded-full peer peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-500/30 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-6 after:w-6 after:transition-all shadow-inner ${
                    theme === 'dark'
                      ? 'bg-gray-700 peer-checked:bg-primary-600'
                      : 'bg-gray-300 peer-checked:bg-primary-500'
                  }`}></div>
                </label>
              </div>
            </div>
          </div>

          {/* Behavior Section */}
          <div className="space-y-5">
            <h3 className={`text-2xl font-bold flex items-center space-x-3 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              <span>⚡</span>
              <span>Behavior</span>
            </h3>
            <div className="space-y-4">
              <div className={`flex items-center justify-between p-5 glass rounded-2xl border-2 shadow-soft ${
                theme === 'dark' ? 'border-dark-700' : 'border-gray-200'
              }`}>
                <div>
                  <p className={`font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Auto-Analyze
                  </p>
                  <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Automatically analyze after upload
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.autoAnalyze}
                    onChange={(e) => handleSettingChange('autoAnalyze', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className={`w-14 h-7 rounded-full peer peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-500/30 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-6 after:w-6 after:transition-all shadow-inner ${
                    theme === 'dark'
                      ? 'bg-gray-700 peer-checked:bg-primary-600'
                      : 'bg-gray-300 peer-checked:bg-primary-500'
                  }`}></div>
                </label>
              </div>

              <div className={`flex items-center justify-between p-5 glass rounded-2xl border-2 shadow-soft ${
                theme === 'dark' ? 'border-dark-700' : 'border-gray-200'
              }`}>
                <div>
                  <p className={`font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Notifications
                  </p>
                  <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Show success and error messages
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.notifications}
                    onChange={(e) => handleSettingChange('notifications', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className={`w-14 h-7 rounded-full peer peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-500/30 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-6 after:w-6 after:transition-all shadow-inner ${
                    theme === 'dark'
                      ? 'bg-gray-700 peer-checked:bg-primary-600'
                      : 'bg-gray-300 peer-checked:bg-primary-500'
                  }`}></div>
                </label>
              </div>
            </div>
          </div>

          {/* About Section */}
          <div className="space-y-5">
            <h3 className={`text-2xl font-bold flex items-center space-x-3 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              <span>ℹ️</span>
              <span>About</span>
            </h3>
            <div className={`p-6 glass rounded-2xl border-2 shadow-soft ${
              theme === 'dark' ? 'border-dark-700' : 'border-gray-200'
            }`}>
              <p className={`font-bold text-xl mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                RepoMind AI v2.0
              </p>
              <p className={`text-sm font-medium mb-5 leading-relaxed ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                AI-powered code analysis and documentation platform powered by IBM Bob
              </p>
              <div className="flex flex-wrap gap-3">
                <span className={`px-4 py-2 rounded-xl text-sm font-bold shadow-soft ${
                  theme === 'dark'
                    ? 'bg-primary-600/20 text-primary-300 border border-primary-500/30'
                    : 'bg-primary-100 text-primary-700 border border-primary-300'
                }`}>
                  React
                </span>
                <span className={`px-4 py-2 rounded-xl text-sm font-bold shadow-soft ${
                  theme === 'dark'
                    ? 'bg-accent-600/20 text-accent-300 border border-accent-500/30'
                    : 'bg-accent-100 text-accent-700 border border-accent-300'
                }`}>
                  IBM Bob AI
                </span>
                <span className={`px-4 py-2 rounded-xl text-sm font-bold shadow-soft ${
                  theme === 'dark'
                    ? 'bg-success-600/20 text-success-300 border border-success-500/30'
                    : 'bg-success-100 text-success-700 border border-success-300'
                }`}>
                  Node.js
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Professional Footer */}
        <div className={`sticky bottom-0 glass border-t p-6 flex justify-end space-x-3 ${
          theme === 'dark' ? 'border-dark-700' : 'border-gray-200'
        }`}>
          <button
            onClick={onClose}
            className="px-8 py-4 bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 text-white font-bold rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-medium hover:shadow-glow"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

// Made with Bob
