'use client';

import { useState } from 'react';
import { useAnchorStore } from '@/store/anchorStore';
import { InterruptInput } from './InterruptInput';

export function LiveOutputStream() {
  const anchorMap  = useAnchorStore((s) => s.anchors);
  const anchors    = Object.values(anchorMap);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Default to first anchor
  const effectiveId  = activeId ?? anchors[0]?.anchorId ?? null;
  const activeAnchor = effectiveId ? anchorMap[effectiveId] : null;

  if (anchors.length === 0) {
    return (
      <div
        style={{
          display:        'flex',
          flexDirection:  'column',
          alignItems:     'center',
          justifyContent: 'center',
          height:         '100%',
          color:          'hsl(var(--muted-foreground))',
          fontSize:       13,
          fontFamily:     'var(--font-mono)',
          gap:            6,
        }}
      >
        <span style={{ opacity: 0.5, fontSize: 20 }}>▋</span>
        <span>Waiting for session…</span>
      </div>
    );
  }

  return (
    <div
      style={{
        display:       'flex',
        flexDirection: 'column',
        height:        '100%',
        overflow:      'hidden',
      }}
    >
      {/* Top Header */}
      <div
        style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          padding:        '10px 14px',
          borderBottom:   '1px solid hsl(var(--border))',
          background:     'hsl(var(--card))',
          flexShrink:     0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div
            style={{
              width:        7,
              height:       7,
              borderRadius: '50%',
              background:   activeAnchor?.status === 'running' ? 'hsl(var(--green))' : 'hsl(var(--indigo))',
            }}
            className={activeAnchor?.status === 'running' ? 'animate-pulse' : ''}
          />
          <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'hsl(var(--foreground))' }}>
            Live Output
          </span>
        </div>
        <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'hsl(var(--muted-foreground))' }}>
          streaming · {activeAnchor?.name ?? 'idle'}
        </span>
      </div>

      {/* Anchor tabs */}
      <div
        style={{
          display:      'flex',
          gap:          0,
          borderBottom: '1px solid hsl(var(--border))',
          flexShrink:   0,
          overflowX:    'auto',
          padding:      '0 4px',
          background:   'hsl(var(--card))',
        }}
      >
        {anchors.map((anchor) => {
          const isActive = anchor.anchorId === effectiveId;
          const dotColor =
            anchor.status === 'running' ? 'hsl(var(--green))'
            : anchor.status === 'done'  ? 'hsl(var(--status-done))'
            : anchor.status === 'error' ? 'hsl(var(--red))'
            : 'hsl(var(--status-idle))';

          return (
            <button
              key={anchor.anchorId}
              onClick={() => setActiveId(anchor.anchorId)}
              style={{
                display:       'flex',
                alignItems:    'center',
                gap:           6,
                padding:       '8px 12px',
                background:    'transparent',
                border:        'none',
                borderBottom:  isActive ? '2px solid hsl(var(--indigo))' : '2px solid transparent',
                cursor:        'pointer',
                color:         isActive ? 'hsl(var(--ice))' : 'hsl(var(--muted-foreground))',
                fontSize:      12,
                fontWeight:    isActive ? 600 : 400,
                whiteSpace:    'nowrap',
                transition:    'all 0.15s',
                fontFamily:    'var(--font-sans)',
              }}
            >
              <div
                style={{
                  width:        6,
                  height:       6,
                  borderRadius: '50%',
                  background:   dotColor,
                  flexShrink:   0,
                }}
                className={anchor.status === 'running' ? 'animate-pulse' : ''}
              />
              {anchor.name}
            </button>
          );
        })}
      </div>

      {/* Stream output area */}
      <div
        style={{
          flex:       1,
          overflowY:  'auto',
          padding:    '14px',
          minHeight:  0,
          background: 'hsl(var(--surface))',
        }}
      >
        {activeAnchor ? (
          <pre
            style={{
              fontFamily:  'var(--font-mono)',
              fontSize:    11.5,
              lineHeight:  1.7,
              color:       activeAnchor.output
                ? 'hsl(var(--foreground))'
                : 'hsl(var(--muted-foreground))',
              whiteSpace:  'pre-wrap',
              wordBreak:   'break-word',
              margin:      0,
            }}
          >
            {activeAnchor.output || (
              activeAnchor.status === 'running'
                ? 'Receiving response…'
                : 'Waiting for task…'
            )}
            {/* Blinking cursor: 2px wide, 13px tall, green, blink animation */}
            {activeAnchor.status === 'running' && (
              <span
                className="animate-blink"
                style={{
                  display:        'inline-block',
                  width:          2,
                  height:         13,
                  background:     'hsl(var(--green))',
                  verticalAlign:  'middle',
                  marginLeft:     3,
                }}
              />
            )}
          </pre>
        ) : (
          <div style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}>
            Select an agent tab
          </div>
        )}
      </div>

      {/* Inject context input */}
      <div
        style={{
          borderTop: '1px solid hsl(var(--border))',
          padding:   '10px 14px',
          flexShrink: 0,
        }}
      >
        <InterruptInput anchorId={effectiveId ?? undefined} />
      </div>
    </div>
  );
}
