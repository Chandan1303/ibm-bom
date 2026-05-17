import { useState } from 'react';
import { uploadRepository, fetchGithubRepository } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';
import { notify } from './NotificationSystem';

function ArchiveIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M21 8V21H3V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M23 3H1V8H23V3Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10 12H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function GithubIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
    </svg>
  );
}

function UploadCloudIcon({ className, style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <polyline points="16 16 12 12 8 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="12" y1="12" x2="12" y2="21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function SearchCodeIcon({ className, style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M8 11H14M11 8V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function FileTextIcon({ className, style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function BookOpenIcon({ className, style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M2 3H8C9.06 3 10.08 3.42 10.83 4.17C11.58 4.92 12 5.94 12 7V21C12 20.2 11.68 19.44 11.12 18.88C10.56 18.32 9.8 18 9 18H2V3Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M22 3H16C14.94 3 13.92 3.42 13.17 4.17C12.42 4.92 12 5.94 12 7V21C12 20.2 12.32 19.44 12.88 18.88C13.44 18.32 14.2 18 15 18H22V3Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function ArrowRightIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

const FEATURES = [
  { Icon: SearchCodeIcon, title: 'Smart Analysis', desc: 'Automatic technology detection, dependency mapping, and architecture insights.' },
  { Icon: FileTextIcon,   title: 'File Explanations', desc: 'Understand any file instantly with AI-powered plain-English explanations.' },
  { Icon: BookOpenIcon,   title: 'Auto Documentation', desc: 'Generate comprehensive, structured documentation for your entire codebase.' },
];

export default function UploadZone({ onUploadComplete }) {
  const [dragging, setDragging]     = useState(false);
  const [uploading, setUploading]   = useState(false);
  const [progress, setProgress]     = useState(0);
  const [uploadMode, setUploadMode] = useState('zip');
  const [githubUrl, setGithubUrl]   = useState('');
  const { theme } = useTheme();

  const handleDrop = async (e) => {
    e.preventDefault();
    setDragging(false);
    await handleUpload(e.dataTransfer.files[0]);
  };

  const handleFileSelect = async (e) => {
    await handleUpload(e.target.files[0]);
  };

  const handleUpload = async (file) => {
    if (!file) return;
    if (!file.name.endsWith('.zip')) { notify('Please upload a ZIP file', 'error'); return; }
    if (file.size > 100 * 1024 * 1024) { notify('File size exceeds 100 MB limit', 'error'); return; }
    setUploading(true);
    setProgress(0);
    try {
      const result = await uploadRepository(file, setProgress);
      onUploadComplete(result);
      notify('Repository uploaded successfully!', 'success');
    } catch (err) {
      notify(err.response?.data?.error?.message || 'Upload failed. Please try again.', 'error');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleGithubSubmit = async (e) => {
    e.preventDefault();
    if (!githubUrl.trim()) { notify('Please enter a GitHub repository URL', 'error'); return; }
    const githubRegex = /^https?:\/\/(www\.)?github\.com\/[\w-]+\/[\w.-]+\/?$/;
    if (!githubRegex.test(githubUrl.trim())) { notify('Please enter a valid GitHub repository URL', 'error'); return; }
    setUploading(true);
    setProgress(0);
    try {
      const result = await fetchGithubRepository(githubUrl.trim(), setProgress);
      onUploadComplete(result);
      setGithubUrl('');
      notify('Repository fetched successfully!', 'success');
    } catch (err) {
      notify(err.response?.data?.error?.message || 'Failed to fetch repository.', 'error');
      setUploading(false);
    }
  };

  const inputBase = {
    backgroundColor: theme === 'dark' ? '#0f172a' : '#f8fafc',
    border: '1px solid var(--border-color)',
    color: 'var(--text-primary)',
    borderRadius: '8px',
    padding: '0.5rem 0.875rem',
    fontSize: '0.9375rem',
    width: '100%',
    outline: 'none',
  };

  return (
    <div className="max-w-2xl mx-auto">

      {/* Hero */}
      <div className="text-center mb-10 animate-fade-in">
        <h2 className="text-3xl font-bold tracking-tight mb-2" style={{ color: 'var(--text-primary)' }}>
          Analyze Your Repository
        </h2>
        <p className="text-sm max-w-lg mx-auto" style={{ color: 'var(--text-secondary)' }}>
          Get instant AI-powered insights, explanations, and documentation for any codebase.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center mb-5">
        <div className="inline-flex p-1 rounded-full" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }} role="tablist">
          {[
            { id: 'zip',    label: 'ZIP File',    Icon: ArchiveIcon },
            { id: 'github', label: 'GitHub URL',  Icon: GithubIcon  },
          ].map(({ id, label, Icon }) => {
            const active = uploadMode === id;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active}
                onClick={() => setUploadMode(id)}
                className="flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'transparent',
                  color: active ? '#ffffff' : 'var(--text-secondary)',
                  boxShadow: active ? 'var(--shadow-sm)' : 'none',
                }}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Upload panel */}
      {uploadMode === 'zip' ? (
        <div
          className="rounded-xl text-center"
          style={{
            border: dragging ? '2px dashed var(--accent)' : '2px dashed var(--border-color)',
            backgroundColor: dragging ? 'var(--accent-subtle)' : 'var(--bg-card)',
            padding: '3rem 2rem',
            opacity: uploading ? 0.85 : 1,
          }}
          onDragOver={(e) => { e.preventDefault(); if (!uploading) setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          {uploading ? (
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto" style={{ backgroundColor: 'var(--accent-subtle)' }}>
                <UploadCloudIcon className="w-6 h-6" style={{ color: 'var(--accent)' }} />
              </div>
              <div>
                <p className="text-sm font-semibold mb-0.5" style={{ color: 'var(--text-primary)' }}>Processing repository…</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{progress}% complete</p>
              </div>
              <div className="w-full rounded-full overflow-hidden" style={{ height: '3px', backgroundColor: 'var(--border-color)' }}>
                <div className="h-full rounded-full transition-all duration-300" style={{ width: `${progress}%`, backgroundColor: 'var(--accent)' }} />
              </div>
            </div>
          ) : (
            <>
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: 'var(--accent-subtle)' }}>
                <UploadCloudIcon className="w-7 h-7" style={{ color: 'var(--accent)' }} />
              </div>
              <p className="text-base font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Drop your ZIP file here</p>
              <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>or click below to browse</p>
              <input type="file" accept=".zip" onChange={handleFileSelect} className="hidden" id="file-upload" disabled={uploading} />
              <label htmlFor="file-upload" className="btn-primary inline-flex cursor-pointer text-sm px-5 py-2">
                Select ZIP file
              </label>
              <div className="flex items-center justify-center gap-4 mt-5 text-xs" style={{ color: 'var(--text-muted)' }}>
                <span>Max 100 MB</span>
                <span className="w-1 h-1 rounded-full inline-block" style={{ backgroundColor: 'var(--border-color)' }} />
                <span>All languages</span>
                <span className="w-1 h-1 rounded-full inline-block" style={{ backgroundColor: 'var(--border-color)' }} />
                <span>AI-powered</span>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="rounded-xl" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', padding: '1.5rem' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--accent-subtle)' }}>
              <GithubIcon className="w-5 h-5" style={{ color: 'var(--accent)' }} />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>GitHub Repository</p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Paste a public repository URL to analyze it</p>
            </div>
          </div>
          <form onSubmit={handleGithubSubmit}>
            <div className="flex gap-2">
              <input
                type="text"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/username/repository"
                style={inputBase}
                onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; e.target.style.boxShadow = '0 0 0 3px var(--accent-subtle)'; }}
                onBlur={(e)  => { e.target.style.borderColor = 'var(--border-color)'; e.target.style.boxShadow = 'none'; }}
                disabled={uploading}
                aria-label="GitHub repository URL"
              />
              <button type="submit" disabled={uploading} className="btn-primary flex-shrink-0 flex items-center gap-1.5 text-sm px-4 py-2" style={{ whiteSpace: 'nowrap' }}>
                {uploading ? 'Fetching…' : <><span>Analyze</span><ArrowRightIcon className="w-4 h-4" /></>}
              </button>
            </div>
            {uploading && (
              <div className="w-full rounded-full overflow-hidden mt-3" style={{ height: '3px', backgroundColor: 'var(--border-color)' }}>
                <div className="h-full rounded-full transition-all duration-300" style={{ width: `${progress}%`, backgroundColor: 'var(--accent)' }} />
              </div>
            )}
          </form>
          <p className="text-xs mt-3" style={{ color: 'var(--text-muted)' }}>Repository must be public.</p>
        </div>
      )}

      {/* Feature cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8">
        {FEATURES.map(({ Icon, title, desc }) => (
          <div key={title} className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3" style={{ backgroundColor: 'var(--accent-subtle)' }}>
              <Icon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            </div>
            <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{title}</p>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Made with Bob
