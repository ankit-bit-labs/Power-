// Visible badge showing prediction/data provenance: model | rule | mock
export function SourceBadge({ source = 'mock', compact = false }) {
  const meta =
    source === 'model'
      ? {
          label: compact ? 'model estimate' : 'Model estimate · human decides',
          color: '#38bdf8',
          bg: 'rgba(56, 189, 248, 0.14)',
          border: 'rgba(56, 189, 248, 0.34)',
        }
      : source === 'rule'
      ? {
          label: 'rule',
          color: '#facc15',
          bg: 'rgba(234, 179, 8, 0.14)',
          border: 'rgba(234, 179, 8, 0.34)',
        }
      : {
          label: 'Sample data',
          color: '#c4b5fd',
          bg: 'rgba(139, 92, 246, 0.14)',
          border: 'rgba(139, 92, 246, 0.34)',
        };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 7px',
        borderRadius: 6,
        fontSize: 10.5,
        fontWeight: 600,
        fontFamily: 'var(--font-mono)',
        color: meta.color,
        background: meta.bg,
        border: `1px solid ${meta.border}`,
        whiteSpace: 'nowrap',
        letterSpacing: '0.02em',
      }}
      title={
        source === 'model'
          ? 'Estimated by ML model — a human officer makes the final decision.'
          : source === 'rule'
          ? 'Computed deterministically by a business/safety/SLA rule.'
          : 'Sample fallback data generated from docs/frontend_api_contract.md.'
      }
    >
      {meta.label}
    </span>
  );
}
