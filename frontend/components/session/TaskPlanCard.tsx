'use client';

import { motion } from 'framer-motion';
import { AnchorStatusDot } from './AnchorStatusDot';
import { useUserMode } from '@/hooks/useUserMode';

interface TaskPlanCardProps {
  index:       number;
  task:        string;
  persona:     string;
  model:       string;
  anchorId:    string;
  accentColor: string;
  status?:     'idle' | 'running' | 'done' | 'error';
}

// TaskPlanCard — frontend.md §4.3 + §7
// Cards slide in from bottom one by one using framer-motion when plan arrives via SSE
export function TaskPlanCard({
  index,
  task,
  persona,
  model,
  accentColor,
  status = 'idle',
}: TaskPlanCardProps) {
  const { isPro } = useUserMode();
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.25, ease: 'easeOut' }}
      style={{
        border:       `1px solid hsl(var(--border))`,
        borderRadius: '10px',
        padding:      '10px 12px',
        background:   'hsl(var(--surface))',
        display:      'flex',
        gap:          10,
        alignItems:   'flex-start',
      }}
    >
      {/* Status dot */}
      <div style={{ paddingTop: 2, flexShrink: 0 }}>
        <AnchorStatusDot status={status} size={7} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Task ID / name slug */}
        <div
          style={{
            fontSize:    11,
            fontWeight:  600,
            fontFamily:  'var(--font-mono)',
            color:       accentColor,
            marginBottom: 2,
            letterSpacing: '0.02em',
          }}
        >
          {task.slice(0, 40).toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}
        </div>
        {/* Plain English description */}
        <p
          style={{
            fontSize:   12,
            color:      'hsl(var(--muted-foreground))',
            lineHeight: 1.5,
          }}
        >
          {task.length > 80 ? task.slice(0, 80) + '…' : task}
        </p>
        {/* Agent assignment */}
        <div style={{ marginTop: 4, fontSize: 11, color: accentColor, display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ color: 'hsl(var(--muted-foreground))' }}>→</span>
          <span style={{ fontWeight: 600 }}>{persona}</span>
          {isPro && (
            <>
              <span style={{ color: 'hsl(var(--muted-foreground))' }}>·</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'hsl(var(--muted-foreground))' }}>{model}</span>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
