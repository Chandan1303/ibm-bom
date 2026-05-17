import { useTheme } from '../contexts/ThemeContext';

// ── Circular score ring ───────────────────────────────────────────────────────
function ScoreRing({ score, grade, size = 120, stroke = 10 }) {
  const r      = (size - stroke) / 2;
  const circ   = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color  = score >= 80 ? '#22c55e' : score >= 60 ? '#3b82f6' : score >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border-color)" strokeWidth={stroke} />
        <circle
          cx={size/2} cy={size/2} r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center leading-none">
        <span className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{score}</span>
        <span className="text-xs font-bold mt-0.5" style={{ color }}>{grade}</span>
      </div>
    </div>
  );
}

// ── Mini bar for breakdown ────────────────────────────────────────────────────
function ScoreBar({ label, value }) {
  const color = value >= 80 ? '#22c55e' : value >= 60 ? '#3b82f6' : value >= 40 ? '#f59e0b' : '#ef4444';
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</span>
        <span className="text-xs font-bold" style={{ color }}>{value}</span>
      </div>
      <div className="rounded-full overflow-hidden" style={{ height: '5px', backgroundColor: 'var(--border-color)' }}>
        <div
          className="h-full rounded-full"
          style={{ width: `${value}%`, backgroundColor: color, transition: 'width 1s cubic-bezier(0.4,0,0.2,1)' }}
        />
      </div>
    </div>
  );
}

// ── Priority badge ────────────────────────────────────────────────────────────
function PriorityBadge({ priority }) {
  const cfg = {
    high:   { bg: 'rgba(239,68,68,0.12)',  color: '#ef4444', label: 'High' },
    medium: { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b', label: 'Medium' },
    low:    { bg: 'rgba(59,130,246,0.12)', color: '#3b82f6', label: 'Low' },
  }[priority] || { bg: 'rgba(100,116,139,0.12)', color: '#64748b', label: priority };

  return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: cfg.bg, color: cfg.color }}>
      {cfg.label}
    </span>
  );
}

// ── Effort badge ──────────────────────────────────────────────────────────────
function EffortBadge({ effort }) {
  const cfg = {
    easy:   { label: '⚡ Easy' },
    medium: { label: '🔧 Medium' },
    hard:   { label: '🏗️ Hard' },
  }[effort] || { label: effort };

  return (
    <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)', border: '1px solid var(--border-color)' }}>
      {cfg.label}
    </span>
  );
}

// ── Category icon ─────────────────────────────────────────────────────────────
function categoryIcon(cat) {
  const map = {
    'Documentation': '📄', 'Testing': '🧪', 'Security': '🔒',
    'CI/CD': '⚙️', 'Legal': '⚖️', 'Code Quality': '✨',
    'DevOps': '🐳', 'Performance': '⚡', 'Architecture': '🏗️',
  };
  return map[cat] || '💡';
}

// ── Main component ────────────────────────────────────────────────────────────
export default function RepoScore({ analysis }) {
  const { theme } = useTheme();

  if (!analysis?.score) return null;

  const { score, improvements = [], strengths = [], summary } = analysis;
  const { overall, breakdown, grade } = score;

  const overallColor = overall >= 80 ? '#22c55e' : overall >= 60 ? '#3b82f6' : overall >= 40 ? '#f59e0b' : '#ef4444';

  const breakdownItems = [
    { label: 'Code Quality',    value: breakdown?.codeQuality     ?? 0 },
    { label: 'Documentation',   value: breakdown?.documentation   ?? 0 },
    { label: 'Testing',         value: breakdown?.testing         ?? 0 },
    { label: 'Security',        value: breakdown?.security        ?? 0 },
    { label: 'Maintainability', value: breakdown?.maintainability ?? 0 },
  ];

  return (
    <div className="space-y-4 animate-fade-in">

      {/* ── Score header card ─────────────────────────────────────────────── */}
      <div className="rounded-xl p-6" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">

          {/* Ring + grade */}
          <div className="flex items-center gap-5 flex-shrink-0">
            <ScoreRing score={overall} grade={grade} size={110} stroke={9} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>Overall Score</p>
              <p className="text-4xl font-bold leading-none" style={{ color: overallColor }}>{overall}<span className="text-lg text-current opacity-60">/100</span></p>
            </div>
          </div>

          {/* Divider */}
          <div className="hidden md:block w-px self-stretch" style={{ backgroundColor: 'var(--border-color)' }} />

          {/* Summary + breakdown */}
          <div className="flex-1 min-w-0">
            {summary && (
              <p className="text-sm mb-4 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{summary}</p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {breakdownItems.map(item => (
                <ScoreBar key={item.label} label={item.label} value={item.value} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Strengths ─────────────────────────────────────────────────────── */}
      {strengths.length > 0 && (
        <div className="rounded-xl p-5" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
          <p className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <span>✅</span> Strengths
          </p>
          <div className="flex flex-wrap gap-2">
            {strengths.map((s, i) => (
              <span key={i} className="text-xs px-3 py-1.5 rounded-full font-medium"
                style={{ backgroundColor: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.2)' }}>
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ── Improvement suggestions ───────────────────────────────────────── */}
      {improvements.length > 0 && (
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border-color)' }}>
          <div className="px-5 py-3 flex items-center justify-between" style={{ backgroundColor: 'var(--bg-elevated)', borderBottom: '1px solid var(--border-color)' }}>
            <p className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <span>💡</span> Improvement Suggestions
            </p>
            <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
              style={{ backgroundColor: 'var(--accent-subtle)', color: 'var(--accent)' }}>
              {improvements.length} items
            </span>
          </div>

          <div style={{ backgroundColor: 'var(--bg-card)' }}>
            {improvements.map((item, i) => (
              <div
                key={i}
                className="px-5 py-4 flex items-start gap-4"
                style={{
                  borderBottom: i < improvements.length - 1 ? '1px solid var(--border-color)' : 'none',
                }}
              >
                {/* Icon */}
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-base"
                  style={{ backgroundColor: 'var(--bg-elevated)' }}>
                  {categoryIcon(item.category)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{item.title}</span>
                    <PriorityBadge priority={item.priority} />
                    <EffortBadge effort={item.effort} />
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{item.description}</p>
                  <p className="text-xs mt-1 font-medium" style={{ color: 'var(--text-muted)' }}>{item.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Made with Bob
