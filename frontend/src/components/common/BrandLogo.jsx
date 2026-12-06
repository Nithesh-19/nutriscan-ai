import { Link } from 'react-router-dom';

export default function BrandLogo({ to = '/' }) {
  return (
    <Link
      to={to}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        fontWeight: 600,
        letterSpacing: '-0.02em',
      }}
    >
      <span
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '9px',
          background: 'var(--color-forest)',
          color: 'var(--color-lime)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3C7.5 3 4 6.5 4 11C4 16 8 20 12 21C16 20 20 16 20 11C20 6.5 16.5 3 12 3Z"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path d="M12 7V17M8.5 11.5L12 14.5L15.5 11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
        <span style={{ fontSize: '1.05rem', color: 'var(--color-forest)', fontWeight: 600 }}>
          NutriScan <span style={{ fontWeight: 400, color: 'var(--color-text-secondary)' }}>AI</span>
        </span>
      </span>
    </Link>
  );
}
