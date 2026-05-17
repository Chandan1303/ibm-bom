import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { useTheme } from '../contexts/ThemeContext';

let diagramCounter = 0;

export default function MermaidDiagram({ chart, title }) {
  const { theme } = useTheme();
  const [svg, setSvg]     = useState('');
  const [error, setError] = useState('');
  const idRef = useRef(`mermaid-${++diagramCounter}`);

  useEffect(() => {
    if (!chart?.trim()) return;

    mermaid.initialize({
      startOnLoad: false,
      theme: theme === 'dark' ? 'dark' : 'default',
      securityLevel: 'loose',
      fontFamily: 'Inter, system-ui, sans-serif',
      flowchart: { useMaxWidth: true, htmlLabels: true, curve: 'basis' },
      sequence: { useMaxWidth: true },
    });

    // Give mermaid a unique id each render to avoid caching issues
    const id = `${idRef.current}-${Date.now()}`;

    mermaid.render(id, chart)
      .then(({ svg: rendered }) => {
        setSvg(rendered);
        setError('');
      })
      .catch((err) => {
        console.error('Mermaid render error:', err);
        setError('Diagram could not be rendered.');
        setSvg('');
      });
  }, [chart, theme]);

  const isDark = theme === 'dark';

  return (
    <div>
      {title && (
        <p
          className="text-sm font-semibold mb-3"
          style={{ color: 'var(--text-primary)' }}
        >
          {title}
        </p>
      )}

      <div
        className="rounded-lg overflow-x-auto"
        style={{
          backgroundColor: isDark ? '#161b22' : '#f6f8fa',
          border: '1px solid var(--border-color)',
          padding: '1rem',
          minHeight: '120px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {error ? (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{error}</p>
        ) : svg ? (
          <div
            className="w-full"
            dangerouslySetInnerHTML={{ __html: svg }}
            style={{ maxWidth: '100%' }}
          />
        ) : (
          <div className="flex gap-1">
            {[0, 1, 2].map(i => (
              <span
                key={i}
                className="w-1.5 h-1.5 rounded-full animate-bounce"
                style={{ backgroundColor: 'var(--text-muted)', animationDelay: `${i * 150}ms` }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Made with Bob
