import { useState, useEffect, useRef } from 'react';
import { chatWithRepo, getChatSuggestions } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';

// ── Inline markdown renderer ──────────────────────────────────────────────

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**'))
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`'))
      return (
        <code key={i} className="px-1 py-0.5 rounded text-xs font-mono bg-black/30">
          {part.slice(1, -1)}
        </code>
      );
    return <span key={i}>{part}</span>;
  });
}

function MessageText({ text }) {
  if (!text) return null;
  const lines = text.split('\n');

  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (line.startsWith('```')) return null;

        if (line.startsWith('## '))
          return <p key={i} className="font-bold text-base mt-2">{line.slice(3)}</p>;

        if (line.startsWith('# '))
          return <p key={i} className="font-bold text-lg mt-2">{line.slice(2)}</p>;

        if (line.startsWith('- ') || line.startsWith('• '))
          return (
            <p key={i} className="flex gap-1.5">
              <span className="text-blue-400 mt-0.5">•</span>
              <span>{renderInline(line.slice(2))}</span>
            </p>
          );

        if (/^\d+\.\s/.test(line)) {
          const num = line.match(/^(\d+)\./)[1];
          return (
            <p key={i} className="flex gap-1.5">
              <span className="text-blue-400 font-mono text-xs mt-0.5 min-w-[16px]">{num}.</span>
              <span>{renderInline(line.replace(/^\d+\.\s/, ''))}</span>
            </p>
          );
        }

        if (!line.trim()) return <div key={i} className="h-1" />;

        return <p key={i}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

// ── Main chatbot component ────────────────────────────────────────────────

export default function RepoChatbot({ repository }) {
  const { theme } = useTheme();
  const [open, setOpen]               = useState(false);
  const [messages, setMessages]       = useState([]);
  const [input, setInput]             = useState('');
  const [loading, setLoading]         = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  const isDark = theme === 'dark';

  // Load suggestions
  useEffect(() => {
    if (!repository?.repositoryId) return;
    getChatSuggestions(repository.repositoryId)
      .then(r => setSuggestions(r.suggestions || []))
      .catch(() => {});
  }, [repository?.repositoryId]);

  // Welcome message
  useEffect(() => {
    if (open && messages.length === 0 && repository) {
      setMessages([{
        role: 'assistant',
        text: `Hi! I'm your AI assistant for **${repository.name}**.\n\nAsk me anything about its structure, files, technologies, or how to get started.`,
        ts: Date.now()
      }]);
    }
  }, [open]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Focus input on open
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  const buildHistory = () =>
    messages
      .filter(m => m.role !== 'error')
      .map(m => ({
        role: m.role,
        content: m.text  // plain string — adapter handles both formats
      }));

  const send = async (text) => {
    const q = (text || input).trim();
    if (!q || loading) return;

    setInput('');
    setShowSuggestions(false);
    setMessages(prev => [...prev, { role: 'user', text: q, ts: Date.now() }]);
    setLoading(true);

    try {
      const res = await chatWithRepo(repository.repositoryId, q, buildHistory());
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: res.answer,
        source: res.source,
        ts: Date.now()
      }]);
    } catch (err) {
      console.error('Chat error:', err);
      setMessages(prev => [...prev, {
        role: 'error',
        text: err?.response?.data?.error?.message || 'Request failed. Make sure the backend is running.',
        ts: Date.now()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setShowSuggestions(true);
    setTimeout(() => {
      setMessages([{
        role: 'assistant',
        text: `Chat cleared! Ask me anything about **${repository.name}**.`,
        ts: Date.now()
      }]);
    }, 50);
  };

  // ── Professional Styles ──────────────────────────────────────────────────
  const panelBg    = isDark ? 'bg-dark-900/95 border-dark-700'   : 'bg-white/95 border-gray-200';
  const headerBg   = 'bg-gradient-to-r from-primary-600 to-accent-600';
  const inputBg    = isDark
    ? 'bg-dark-800 border-dark-700 text-white placeholder-gray-500'
    : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400';
  const userBubble = 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-medium';
  const botBubble  = isDark
    ? 'bg-dark-800 text-gray-100 border border-dark-700 shadow-soft'
    : 'bg-gray-100 text-gray-800 border border-gray-200 shadow-soft';
  const errBubble  = 'bg-error-900/30 text-error-300 border border-error-700/40';

  return (
    <>
      {/* Professional Floating Button */}
      <button
        onClick={() => setOpen(o => !o)}
        className={`fixed bottom-8 right-8 z-50 w-16 h-16 rounded-full shadow-hard flex items-center justify-center transition-all duration-500 hover:scale-110 active:scale-95 ${headerBg} hover:shadow-glow`}
        title="Chat with AI about this repo"
      >
        {open
          ? <span className="text-white text-2xl font-bold">✕</span>
          : <span className="text-3xl animate-float">🤖</span>
        }
        {!open && (
          <span className="absolute inset-0 rounded-full bg-primary-500 opacity-30 animate-ping" />
        )}
      </button>

      {/* Professional Chat Panel */}
      {open && (
        <div
          className={`fixed bottom-28 right-8 z-50 w-[400px] max-w-[calc(100vw-32px)] rounded-3xl shadow-hard border-2 flex flex-col overflow-hidden backdrop-blur-xl ${panelBg} animate-scale-in`}
          style={{ height: '560px' }}
        >
          {/* Professional Header */}
          <div className={`${headerBg} px-5 py-4 flex items-center justify-between flex-shrink-0 shadow-medium`}>
            <div className="flex items-center gap-3">
              <span className="text-2xl animate-float">🤖</span>
              <div>
                <p className="text-white font-bold text-base leading-tight tracking-tight">RepoMind AI</p>
                <p className="text-primary-200 text-xs truncate max-w-[220px] font-medium">{repository?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={clearChat}
                className="text-primary-200 hover:text-white text-sm px-3 py-1.5 rounded-lg hover:bg-white/10 transition-all font-semibold"
                title="Clear chat"
              >
                🗑️
              </button>
              <button
                onClick={() => setOpen(false)}
                className="text-primary-200 hover:text-white text-xl leading-none hover:bg-white/10 w-8 h-8 rounded-lg flex items-center justify-center transition-all"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Professional Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                {msg.role !== 'user' && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center text-base flex-shrink-0 mr-2.5 mt-0.5 shadow-medium">
                    🤖
                  </div>
                )}
                <div
                  className={`max-w-[82%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'  ? `${userBubble} rounded-tr-md` :
                    msg.role === 'error' ? `${errBubble} rounded-tl-md`  :
                    `${botBubble} rounded-tl-md`
                  }`}
                >
                  <MessageText text={msg.text} />
                  {msg.source === 'local' && (
                    <p className="text-xs opacity-50 mt-1">
                      ⚠️ AI unavailable — set IBM_BOB_PROJECT_ID in backend/.env
                    </p>
                  )}
                  {msg.source === 'ibm-bob' && (
                    <p className="text-xs opacity-40 mt-1">✦ IBM Bob</p>
                  )}
                  {msg.source === 'groq' && (
                    <p className="text-xs opacity-40 mt-1">✦ Groq (fallback)</p>
                  )}
                </div>
              </div>
            ))}

            {/* Professional Typing Indicator */}
            {loading && (
              <div className="flex justify-start animate-fade-in">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center text-base flex-shrink-0 mr-2.5 mt-0.5 shadow-medium">
                  🤖
                </div>
                <div className={`px-5 py-3.5 rounded-2xl rounded-tl-md ${botBubble}`}>
                  <div className="flex gap-1.5 items-center h-5">
                    <span className="w-2.5 h-2.5 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2.5 h-2.5 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2.5 h-2.5 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Professional Suggestions */}
          {showSuggestions && suggestions.length > 0 && !loading && (
            <div className={`px-4 pb-3 flex-shrink-0 border-t ${isDark ? 'border-dark-700' : 'border-gray-200'}`}>
              <p className={`text-xs mt-3 mb-2 font-bold uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Suggested Questions
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestions.slice(0, 4).map((s, i) => (
                  <button
                    key={i}
                    onClick={() => send(s)}
                    className={`text-xs px-3 py-2 rounded-xl border-2 transition-all hover:scale-105 active:scale-95 text-left font-medium shadow-soft ${
                      isDark
                        ? 'border-dark-600 text-gray-300 hover:border-primary-500 hover:text-primary-300 bg-dark-800/70'
                        : 'border-gray-300 text-gray-600 hover:border-primary-400 hover:text-primary-600 bg-gray-50'
                    }`}
                  >
                    {s.length > 40 ? s.slice(0, 40) + '…' : s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Professional Input */}
          <div className={`px-4 py-4 border-t flex-shrink-0 ${isDark ? 'border-dark-700' : 'border-gray-200'}`}>
            <div className="flex gap-3 items-end">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask about this codebase..."
                rows={1}
                disabled={loading}
                className={`flex-1 px-4 py-3 rounded-xl border-2 text-sm resize-none focus:outline-none focus:ring-4 focus:ring-primary-500/30 transition-all disabled:opacity-50 font-medium ${inputBg}`}
                style={{ maxHeight: '90px', overflowY: 'auto' }}
              />
              <button
                onClick={() => send()}
                disabled={!input.trim() || loading}
                className="w-11 h-11 rounded-xl bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 text-white flex items-center justify-center flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95 disabled:hover:scale-100 shadow-medium hover:shadow-glow"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
            <p className={`text-xs mt-2 text-center font-semibold ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
              Powered by IBM Bob · Groq fallback • Enter to send
            </p>
          </div>
        </div>
      )}
    </>
  );
}

// Made with Bob
