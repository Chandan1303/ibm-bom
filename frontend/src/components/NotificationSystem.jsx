import { useState, useEffect, useRef } from 'react';

let notificationId = 0;
const notificationCallbacks = new Set();

export const notify = (message, type = 'info', duration = 4500) => {
  const id = notificationId++;
  notificationCallbacks.forEach(cb => cb({ id, message, type, duration }));
};

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

const TYPE_CONFIG = {
  success: { dot: '#22c55e', border: '#22c55e' },
  error:   { dot: '#ef4444', border: '#ef4444' },
  warning: { dot: '#f59e0b', border: '#f59e0b' },
  info:    { dot: '#3b82f6', border: '#3b82f6' },
};

function Toast({ notification, onRemove }) {
  const { id, message, type, duration } = notification;
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.info;
  const [visible, setVisible]           = useState(false);
  const [progressWidth, setProgressWidth] = useState(100);
  const startTimeRef = useRef(null);
  const rafRef       = useRef(null);

  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(t);
  }, []);

  useEffect(() => {
    if (duration <= 0) return;
    startTimeRef.current = performance.now();
    const tick = (now) => {
      const remaining = Math.max(0, 1 - (now - startTimeRef.current) / duration);
      setProgressWidth(remaining * 100);
      if (remaining > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        handleDismiss();
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [duration]);

  const handleDismiss = () => {
    setVisible(false);
    setTimeout(() => onRemove(id), 300);
  };

  return (
    <div
      role="alert"
      aria-live="polite"
      style={{
        transform: visible ? 'translateY(0)' : 'translateY(12px)',
        opacity: visible ? 1 : 0,
        transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease',
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderLeft: `3px solid ${config.border}`,
        borderRadius: '10px',
        boxShadow: 'var(--shadow-md)',
        overflow: 'hidden',
        minWidth: '280px',
        maxWidth: '360px',
        pointerEvents: 'all',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '12px 14px' }}>
        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: config.dot, flexShrink: 0, marginTop: '4px' }} />
        <p style={{ flex: 1, fontSize: '0.875rem', fontWeight: 500, lineHeight: '1.4', color: 'var(--text-primary)', margin: 0 }}>
          {message}
        </p>
        <button
          onClick={handleDismiss}
          aria-label="Dismiss"
          style={{ flexShrink: 0, background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px' }}
        >
          <CloseIcon />
        </button>
      </div>
      {duration > 0 && (
        <div style={{ height: '2px', backgroundColor: 'var(--border-color)' }}>
          <div style={{ height: '100%', width: `${progressWidth}%`, backgroundColor: config.dot, transition: 'width 100ms linear' }} />
        </div>
      )}
    </div>
  );
}

export default function NotificationSystem() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const add = (n) => setNotifications(prev => [...prev, n]);
    notificationCallbacks.add(add);
    return () => notificationCallbacks.delete(add);
  }, []);

  const remove = (id) => setNotifications(prev => prev.filter(n => n.id !== id));

  if (notifications.length === 0) return null;

  return (
    <div
      aria-label="Notifications"
      style={{ position: 'fixed', bottom: '24px', left: '24px', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '8px', pointerEvents: 'none' }}
    >
      {notifications.map(n => <Toast key={n.id} notification={n} onRemove={remove} />)}
    </div>
  );
}

// Made with Bob
