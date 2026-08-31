'use client';

import { AnchorStatus } from '@/store/anchorStore';

// StatusBadge — frontend.md §4.3
// idle: grey · running: blue · done: green · error: red
// planning: amber (not purple)
const STATUS_CONFIG: Record<
  AnchorStatus | 'planning' | 'reconnecting',
  { label: string; dotColor: string; bg: string; textColor: string }
> = {
  idle: {
    label:     'IDLE',
    dotColor:  'hsl(var(--status-idle))',
    bg:        'hsl(var(--status-idle) / 0.1)',
    textColor: 'hsl(var(--status-idle))',
  },
  running: {
    label:     'RUNNING',
    dotColor:  'hsl(var(--status-running))',
    bg:        'hsl(var(--status-running) / 0.1)',
    textColor: 'hsl(var(--status-running))',
  },
  done: {
    label:     'DONE',
    dotColor:  'hsl(var(--status-done))',
    bg:        'hsl(var(--status-done) / 0.1)',
    textColor: 'hsl(var(--status-done))',
  },
  error: {
    label:     'ERROR',
    dotColor:  'hsl(var(--status-error))',
    bg:        'hsl(var(--status-error) / 0.1)',
    textColor: 'hsl(var(--status-error))',
  },
  planning: {
    label:     'PLANNING',
    dotColor:  'hsl(var(--primary))',        // amber
    bg:        'hsl(var(--primary) / 0.1)',
    textColor: 'hsl(var(--primary))',
  },
  reconnecting: {
    label:     'RECONNECTING',
    dotColor:  'hsl(38,92%,55%)',
    bg:        'hsl(38,92%,55% / 0.1)',
    textColor: 'hsl(38,92%,60%)',
  },
};

interface StatusBadgeProps {
  status: AnchorStatus | 'planning' | 'reconnecting';
  size?:  'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config   = STATUS_CONFIG[status] ?? STATUS_CONFIG.idle;
  const fontSize = size === 'sm' ? '10px' : '11px';
  const isRunning = status === 'running' || status === 'planning' || status === 'reconnecting';

  return (
    <span
      style={{
        display:       'inline-flex',
        alignItems:    'center',
        gap:           5,
        padding:       '2px 8px',
        borderRadius:  '100px',
        background:    config.bg,
        color:         config.textColor,
        fontSize,
        fontWeight:    600,
        letterSpacing: '0.06em',
        fontFamily:    'var(--font-sans)',
      }}
    >
      {/* Status dot */}
      <span style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 6, height: 6 }}>
        {isRunning && (
          <span
            className="animate-status-pulse"
            style={{
              position:     'absolute',
              inset:        0,
              borderRadius: '50%',
              background:   config.dotColor,
            }}
          />
        )}
        <span
          style={{
            width:        6,
            height:       6,
            borderRadius: '50%',
            background:   config.dotColor,
            flexShrink:   0,
            position:     'relative',
          }}
        />
      </span>
      {config.label}
    </span>
  );
}
