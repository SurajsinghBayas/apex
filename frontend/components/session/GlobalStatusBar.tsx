'use client';

import { useAnchorStore  } from '@/store/anchorStore';
import { useSessionStore } from '@/store/sessionStore';
import { usePathname     } from 'next/navigation';

/**
 * Global bottom status bar — shown on ALL pages.
 * On session pages: shows live anchor/token data.
 * On other pages: shows static "session: none" fallback.
 */
export function GlobalStatusBar() {
  const pathname      = usePathname();
  const anchorMap     = useAnchorStore((s) => s.anchors);
  const sessionId     = useSessionStore((s) => s.sessionId);
  const totalTokens   = useSessionStore((s) => s.totalTokens  ?? 0);
  const totalCostUsd  = useSessionStore((s) => s.totalCostUsd ?? 0);
  const status        = useSessionStore((s) => s.status);
  const mergeStrategy = useSessionStore((s) => s.mergeStrategy) ?? 'sequential';

  const anchors = Object.values(anchorMap);
  const running = anchors.filter((a) => a.status === 'running').length;
  const waiting = anchors.filter((a) => a.status === 'pending').length;
  const done    = anchors.filter((a) => a.status === 'done').length;
  const failed  = anchors.filter((a) => a.status === 'error').length;

  const isSessionPage = pathname?.startsWith('/session/') && !pathname?.startsWith('/session/new');
  const isActiveSession = sessionId && status !== 'idle';

  // Don't double-render on the session/[id] page which has its own BottomStatusBar
  // instead keep one global bar everywhere
  const segments: string[] = isActiveSession
    ? [
        `anchors: ${running} running · ${waiting} waiting · ${done} done${failed > 0 ? ` · ${failed} failed` : ''}`,
        `tokens: ${totalTokens.toLocaleString()}`,
        `cost: $${totalCostUsd.toFixed(4)}`,
        `strategy: ${mergeStrategy}`,
        `session: #${sessionId?.slice(0, 8) ?? '—'}`,
        'role: admin',
      ]
    : [
        'PHASE 1 · V0.1',
        'session: none',
        'role: admin',
      ];

  const isLive = isActiveSession && ['running', 'planning', 'merging'].includes(status);

  return (
    <div
      id="global-statusbar"
      style={{
        display:    'flex',
        alignItems: 'center',
        height:     24,
        background: 'hsl(var(--statusbar-bg))',
        borderTop:  '1px solid hsl(var(--statusbar-border))',
        padding:    '0 12px',
        flexShrink: 0,
        overflow:   'hidden',
        userSelect: 'none',
        gap:        0,
      }}
    >
      {segments.map((seg, i) => (
        <div
          key={i}
          style={{
            display:     'flex',
            alignItems:  'center',
            padding:     '0 10px',
            borderRight: i < segments.length - 1 ? '1px solid hsl(var(--statusbar-border))' : 'none',
            fontSize:    10.5,
            fontFamily:  'var(--font-mono)',
            color:       'hsl(var(--statusbar-text))',
            whiteSpace:  'nowrap',
          }}
        >
          {seg}
        </div>
      ))}

      {/* Live indicator dot — rightmost */}
      <div
        style={{
          marginLeft:  'auto',
          display:     'flex',
          alignItems:  'center',
          gap:         5,
          padding:     '0 0 0 10px',
          fontSize:    10,
          fontFamily:  'var(--font-mono)',
          color:       'hsl(var(--statusbar-text))',
        }}
      >
        <div
          className={isLive ? 'animate-dot-pulse' : ''}
          style={{
            width:        5,
            height:       5,
            borderRadius: '50%',
            background:   isLive
              ? 'hsl(var(--green))'
              : status === 'done'
                ? 'hsl(var(--status-done))'
                : status === 'failed'
                  ? 'hsl(var(--red))'
                  : 'hsl(var(--status-idle))',
          }}
        />
        {status}
      </div>
    </div>
  );
}
