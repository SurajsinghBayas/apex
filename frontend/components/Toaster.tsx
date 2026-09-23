'use client';

import { useUiStore } from '@/store/uiStore';
import { X } from 'lucide-react';

const COLORS: Record<string, string> = {
  info: 'hsl(var(--info))',
  success: 'hsl(var(--success))',
  warning: 'hsl(var(--warning))',
  error: 'hsl(var(--error))',
};

/** Global toast stack — renders uiStore notifications bottom-right. */
export function Toaster() {
  const notifications = useUiStore((s) => s.notifications);
  const removeNotification = useUiStore((s) => s.removeNotification);

  if (notifications.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 44,
        right: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        zIndex: 200,
        maxWidth: 360,
      }}
    >
      {notifications.slice(-4).map((n) => (
        <div
          key={n.id}
          className="animate-slide-in-up index-card"
          style={{ borderRadius: 10, padding: '12px 14px', display: 'flex', gap: 10, alignItems: 'flex-start' }}
        >
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[n.type] ?? COLORS.info, marginTop: 5, flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'hsl(var(--foreground))' }}>{n.title}</div>
            <div style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', lineHeight: 1.5 }}>{n.message}</div>
          </div>
          <button
            onClick={() => removeNotification(n.id)}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--muted-foreground))', display: 'flex', padding: 2 }}
          >
            <X size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}
