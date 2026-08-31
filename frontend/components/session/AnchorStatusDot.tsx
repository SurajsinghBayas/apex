'use client';

import { motion } from 'framer-motion';
import { AnchorStatus } from '@/store/anchorStore';

// AnchorStatusDot — frontend.md §7 (Framer Motion pulse ring)
// idle: grey · running: pulsing blue ring · done: green · error: red

const DOT_COLORS: Record<AnchorStatus, string> = {
  idle:    'hsl(var(--status-idle))',
  running: 'hsl(var(--status-running))',
  done:    'hsl(var(--status-done))',
  error:   'hsl(var(--status-error))',
};

interface AnchorStatusDotProps {
  status: AnchorStatus;
  size?:  number;
}

export function AnchorStatusDot({ status, size = 8 }: AnchorStatusDotProps) {
  const color = DOT_COLORS[status];

  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size }}>
      {/* Pulse ring — only when running */}
      {status === 'running' && (
        <motion.span
          style={{
            position:     'absolute',
            inset:        0,
            borderRadius: '50%',
            background:   'hsl(var(--status-running))',
          }}
          animate={{ scale: [1, 1.8, 1], opacity: [0.8, 0, 0.8] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      {/* Solid dot */}
      <span
        style={{
          width:        size,
          height:       size,
          borderRadius: '50%',
          background:   color,
          display:      'block',
          flexShrink:   0,
        }}
      />
    </span>
  );
}
