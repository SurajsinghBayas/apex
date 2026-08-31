'use client';

import { AnchorStatus } from '@/store/anchorStore';

// Issue #16 §2.5 — StatusBadge with semantic color tokens
const STATUS_CONFIG: Record<
  AnchorStatus | 'planning' | 'reconnecting',
  { label: string; dot: string; bg: string; text: string }
> = {
  idle:         { label: 'IDLE',         dot: 'bg-[hsl(var(--status-idle))]',    bg: 'bg-[hsl(var(--status-idle)/0.12)]',    text: 'text-[hsl(var(--status-idle))]' },
  running:      { label: 'RUNNING',      dot: 'bg-[hsl(var(--status-running))] animate-pulse', bg: 'bg-[hsl(var(--status-running)/0.12)]', text: 'text-[hsl(var(--status-running))]' },
  done:         { label: 'DONE',         dot: 'bg-[hsl(var(--status-done))]',    bg: 'bg-[hsl(var(--status-done)/0.12)]',    text: 'text-[hsl(var(--status-done))]' },
  error:        { label: 'ERROR',        dot: 'bg-[hsl(var(--status-error))]',   bg: 'bg-[hsl(var(--status-error)/0.12)]',   text: 'text-[hsl(var(--status-error))]' },
  planning:     { label: 'PLANNING',     dot: 'bg-purple-400 animate-pulse',     bg: 'bg-purple-500/10',                      text: 'text-purple-400' },
  reconnecting: { label: 'RECONNECTING', dot: 'bg-yellow-400 animate-ping',      bg: 'bg-yellow-500/10',                      text: 'text-yellow-400' },
};

interface StatusBadgeProps {
  status: AnchorStatus | 'planning' | 'reconnecting';
  size?:  'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.idle;
  const textSize = size === 'sm' ? 'text-[10px]' : 'text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-semibold tracking-wider ${textSize} ${config.bg} ${config.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}
