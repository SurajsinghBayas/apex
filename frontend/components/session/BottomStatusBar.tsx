'use client';

import { useAnchorStore } from '@/store/anchorStore';
import { useSessionStore } from '@/store/sessionStore';
import { useUserMode } from '@/hooks/useUserMode';
import { Crown } from 'lucide-react';

export function BottomStatusBar() {
  const anchorMap     = useAnchorStore((s) => s.anchors);
  const sessionId     = useSessionStore((s) => s.sessionId);
  const totalTokens   = useSessionStore((s) => s.totalTokens  ?? 0);
  const totalCostUsd  = useSessionStore((s) => s.totalCostUsd ?? 0);
  const status        = useSessionStore((s) => s.status);
  const mergeStrategy = useSessionStore((s) => s.mergeStrategy) ?? 'sequential';
  const { isPro }     = useUserMode();

  const anchors = Object.values(anchorMap);
  const working = anchors.filter((a) => a.status === 'running').length;
  const starred = anchors.filter((a) => a.status === 'done').length;
  const help = anchors.filter((a) => a.status === 'error').length;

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
      {/* Teacher segment */}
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
        HOMEROOM
      </div>

      {[
        anchors.length > 0
          ? `${working} working · ${starred} gold stars${help > 0 ? ` · ${help} need help` : ''}`
          : 'Empty classroom',
        ...(isPro
          ? [
              `${totalTokens.toLocaleString()} pencils`,
              `$${totalCostUsd.toFixed(4)}`,
              `grading: ${mergeStrategy}`,
              sessionId ? `class: ${sessionId.slice(0, 8)}` : 'no class',
            ]
          : []),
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
