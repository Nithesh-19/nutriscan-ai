import { motion } from 'motion/react';

export default function MacroProgressBar({
  label,
  consumed = 0,
  target = 100,
  unit = 'g',
  accentColor = 'var(--color-forest)',
}) {
  const safeTarget = target > 0 ? target : 1;
  const rawPct = (consumed / safeTarget) * 100;
  const clampedPct = Math.min(100, Math.max(0, rawPct));
  const over = rawPct > 105;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: '12px',
        }}
      >
        <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text-primary)' }}>
          {label}
        </span>
        <span className="num" style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
          <strong style={{ color: 'var(--color-text-primary)', fontWeight: 600 }}>
            {Math.round(consumed)}
            {unit}
          </strong>{' '}
          / {Math.round(target)}
          {unit}
        </span>
      </div>
      <div
        style={{
          height: '8px',
          borderRadius: '999px',
          background: 'var(--color-bg-muted)',
          border: '1px solid var(--color-border)',
          overflow: 'hidden',
        }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clampedPct}%` }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{
            height: '100%',
            borderRadius: '999px',
            background: over ? '#A34A3C' : accentColor,
          }}
        />
      </div>
    </div>
  );
}
