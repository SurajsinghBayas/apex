'use client';

import { useState } from 'react';
import { useAnchorStore } from '@/store/anchorStore';
import { InterruptInput } from './InterruptInput';
import { Crown } from 'lucide-react';

export function LiveOutputStream() {
  const anchorMap  = useAnchorStore((s) => s.anchors);
  const anchors    = Object.values(anchorMap);
  const [activeId, setActiveId] = useState<string | null>(null);

  const effectiveId  = activeId ?? anchors[0]?.anchorId ?? null;
  const activeAnchor = effectiveId ? anchorMap[effectiveId] : null;

  if (anchors.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          color: 'hsl(var(--muted-foreground))',
          fontSize: 13,
          fontFamily: 'var(--font-mono)',
          gap: 10,
          padding: 24,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: 'hsl(var(--captain) / 0.08)',
            border: '1px solid hsl(var(--captain) / 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'hsl(var(--captain))',
          }}
        >
          <Crown size={17} />
        </div>
        <span>Waiting for the Teacher to seat students…</span>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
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
          display: 'flex',
          gap: 0,
          borderBottom: '1px solid hsl(var(--border))',
          flexShrink: 0,
          overflowX: 'auto',
          padding: '0 4px',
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
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 12px',
                background: 'transparent',
                border: 'none',
                borderBottom: isActive ? '2px solid hsl(var(--captain))' : '2px solid transparent',
                cursor: 'pointer',
                color: isActive ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
                fontSize: 12,
                fontWeight: isActive ? 600 : 400,
                whiteSpace: 'nowrap',
                transition: 'all 0.15s',
                fontFamily: 'var(--font-sans)',
              }}
            >
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: dotColor,
                  flexShrink: 0,
                }}
                className={anchor.status === 'running' ? 'animate-pulse' : ''}
              />
              {anchor.name}
            </button>
          );
        })}
      </div>

      {/* Stream */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '14px',
          minHeight: 0,
        }}
      >
        {activeAnchor ? (
          <pre
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              lineHeight: 1.75,
              color: activeAnchor.output
                ? 'hsl(var(--foreground))'
                : 'hsl(var(--muted-foreground))',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              margin: 0,
            }}
          >
            {activeAnchor.output || (
              activeAnchor.status === 'running'
                ? 'Scribbling away…'
                : 'Waiting for the bell…'
            )}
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
            Select an anchor tab
          </div>
        )}
      </div>

      {/* Inject */}
      <div
        style={{
          borderTop: '1px solid hsl(var(--border))',
          padding: '10px 14px',
          flexShrink: 0,
        }}
      >
        <InterruptInput anchorId={effectiveId ?? undefined} />
      </div>
    </div>
  );
}
