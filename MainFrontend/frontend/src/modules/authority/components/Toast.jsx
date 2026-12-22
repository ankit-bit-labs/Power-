import { IconCheckCircle, IconAlertTriangle, IconInfo, IconClose } from './Icons.jsx';

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((t) => {
        const iconColor =
          t.type === 'success'
            ? '#22c55e'
            : t.type === 'error'
            ? '#ef4444'
            : t.type === 'warning'
            ? '#eab308'
            : '#38bdf8';
        return (
          <div key={t.id} className={`toast ${t.type || 'info'}`}>
            <span style={{ color: iconColor, display: 'flex', flexShrink: 0 }}>
              {t.type === 'success' ? (
                <IconCheckCircle size={18} />
              ) : t.type === 'error' || t.type === 'warning' ? (
                <IconAlertTriangle size={18} />
              ) : (
                <IconInfo size={18} />
              )}
            </span>
            <span style={{ flex: 1 }}>{t.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              className="btn-ghost"
              style={{ padding: 2, minHeight: 24, border: 'none' }}
              aria-label="Dismiss notification"
            >
              <IconClose size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
