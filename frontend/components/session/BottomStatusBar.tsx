'use client';

import { useAnchorStore } from '@/store/anchorStore';
import { useSessionStore } from '@/store/sessionStore';
import { Crown } from 'lucide-react';

export function BottomStatusBar() {
  const anchorMap     = useAnchorStore((s) => s.anchors);
  const sessionId     = useSessionStore((s) => s.sessionId);
  const totalTokens   = useSessionStore((s) => s.totalTokens  ?? 0);
  const totalCostUsd  = useSessionStore((s) => s.totalCostUsd ?? 0);
  const status        = useSessionStore((s) => s.status);
  const mergeStrategy = useSessionStore((s) => s.mergeStrategy) ?? 'sequential';

  const anchors = Object.values(anchorMap);
  const running = anchors.filter((a) => a.status === 'running').length;
  const done    = anchors.filter((a) => a.status === 'done').length;
  const failed  = anchors.filter((a) => a.status === 'error').length;

  return (
    <div
      id="bottom-statusbar"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 0,
        height: 26,
        background: 'hsl(var(--card))',
        borderTop: '1px solid hsl(var(--border))',
        padding: '0 12px',
        flexShrink: 0,
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* Captain segment */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '0 10px',
          borderRight: '1px solid hsl(var(--border))',
          fontSize: 10,
          fontFamily: 'var(--font-mono)',
          color: 'hsl(var(--captain))',
          whiteSpace: 'nowrap',
        }}
      >
        <Crown size={10} />
        LEGEND
      </div>

      {[
        anchors.length > 0
          ? `${running} running · ${done} done${failed > 0 ? ` · ${failed} failed` : ''}`
          : 'No anchors',
        `${totalTokens.toLocaleString()} tokens`,
        `$${totalCostUsd.toFixed(4)}`,
        `merge: ${mergeStrategy}`,
        sessionId ? `sid: ${sessionId.slice(0, 8)}` : 'no session',
      ].map((seg, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '0 10px',
            borderRight: '1px solid hsl(var(--border))',
            fontSize: 10,
            fontFamily: 'var(--font-mono)',
            color: 'hsl(var(--muted-foreground))',
            whiteSpace: 'nowrap',
          }}
        >
          {seg}
        </div>
      ))}

      {/* Status dot */}
      <div
        style={{
          marginLeft: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          padding: '0 0 0 10px',
          fontSize: 10,
          fontFamily: 'var(--font-mono)',
          color: 'hsl(var(--muted-foreground))',
        }}
      >
        <div
          style={{
            width: 5,
            height: 5,
            borderRadius: '50%',
            background: status === 'running' || status === 'planning' || status === 'merging'
              ? 'hsl(var(--green))'
              : status === 'done'
                ? 'hsl(var(--status-done))'
                : status === 'failed'
                  ? 'hsl(var(--red))'
                  : 'hsl(var(--status-idle))',
          }}
          className={['running', 'planning', 'merging'].includes(status) ? 'animate-dot-pulse' : ''}
        />
        {status}
      </div>
    </div>
  );
}
