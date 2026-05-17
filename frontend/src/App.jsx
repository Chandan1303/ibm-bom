import { useState, useEffect } from 'react';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import UploadZone from './components/UploadZone';
import Dashboard from './components/Dashboard';
import ThemeToggle from './components/ThemeToggle';
import NotificationSystem from './components/NotificationSystem';
import SettingsPanel from './components/SettingsPanel';

function BrainIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 2C9.5 2 7.5 3.5 7 5.5C5.5 5.8 4 7 4 9C4 10.2 4.5 11.3 5.3 12C4.5 12.7 4 13.8 4 15C4 17 5.5 18.5 7.5 18.8C8 20.6 9.8 22 12 22C14.2 22 16 20.6 16.5 18.8C18.5 18.5 20 17 20 15C20 13.8 19.5 12.7 18.7 12C19.5 11.3 20 10.2 20 9C20 7 18.5 5.8 17 5.5C16.5 3.5 14.5 2 12 2Z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12 6V12M12 12L9 10M12 12L15 10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function SettingsIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.75"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function UploadIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M21 15V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M17 8L12 3L7 8M12 3V15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function AppContent() {
  const [repository, setRepository] = useState(null);
  const [view, setView] = useState('upload');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    const handleKeyPress = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSettingsOpen(prev => !prev);
      }
      if (e.key === 'Escape' && settingsOpen) setSettingsOpen(false);
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [settingsOpen]);

  const handleUploadComplete = (result) => { setRepository(result); setView('dashboard'); };
  const handleReset = () => { setRepository(null); setView('upload'); };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>

      {/* Header */}
      <header className="sticky top-0 z-50 h-16" style={{ backgroundColor: 'var(--header-bg)', borderBottom: '1px solid var(--border-color)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}>
        <div className="max-w-[1280px] mx-auto px-6 h-full flex items-center justify-between">

          {/* Logo */}
          <button onClick={handleReset} className="flex items-center gap-2.5" aria-label="Go to home">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--accent)', color: '#fff' }}>
              <BrainIcon className="w-5 h-5" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-sm font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>RepoMind AI</span>
              <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>AI Code Analysis</span>
            </div>
          </button>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setSettingsOpen(true)}
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ color: 'var(--text-secondary)', border: '1px solid var(--border-color)', backgroundColor: 'transparent' }}
              title="Settings (Ctrl+K)"
              aria-label="Open settings"
            >
              <SettingsIcon className="w-[18px] h-[18px]" />
            </button>
            {repository && (
              <button onClick={handleReset} className="btn-primary flex items-center gap-2 h-9 px-4 text-sm">
                <UploadIcon className="w-4 h-4" />
                <span>New Repo</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 py-12 animate-fade-in">
        <div className="max-w-[1280px] mx-auto px-6">
          {view === 'upload' ? (
            <UploadZone onUploadComplete={handleUploadComplete} />
          ) : (
            <Dashboard repository={repository} />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
        <div className="max-w-[1280px] mx-auto px-6 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded flex items-center justify-center" style={{ backgroundColor: 'var(--accent)', color: '#fff' }}>
                <BrainIcon className="w-3.5 h-3.5" />
              </div>
              <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>RepoMind AI — AI-powered code analysis</span>
            </div>
            <nav className="flex items-center gap-6" aria-label="Footer navigation">
              {['Documentation', 'API', 'GitHub'].map(link => (
                <a key={link} href="#" className="text-sm" style={{ color: 'var(--text-muted)' }}>{link}</a>
              ))}
            </nav>
          </div>
          <div className="mt-6 pt-6 text-center text-xs" style={{ borderTop: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
            © 2024 RepoMind AI · Powered by Groq AI
          </div>
        </div>
      </footer>

      <SettingsPanel isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <NotificationSystem />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;

// Made with Bob
