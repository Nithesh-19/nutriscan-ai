export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div
      className="card"
      style={{
        padding: '44px 28px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px',
        background: 'var(--color-surface)',
      }}
    >
      {Icon && (
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'var(--color-bg-muted)',
            border: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-forest)',
          }}
        >
          <Icon size={22} strokeWidth={1.75} />
        </div>
      )}
      <h3 className="serif" style={{ fontSize: '1.35rem', color: 'var(--color-text-primary)' }}>
        {title}
      </h3>
      <p
        style={{
          fontSize: '0.9375rem',
          color: 'var(--color-text-secondary)',
          maxWidth: '420px',
        }}
      >
        {description}
      </p>
      {action && <div style={{ marginTop: '8px' }}>{action}</div>}
    </div>
  );
}
