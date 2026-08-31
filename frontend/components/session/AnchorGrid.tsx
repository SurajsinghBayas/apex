'use client';

import { useAnchorStore } from '@/store/anchorStore';
import { useSessionStore } from '@/store/sessionStore';
import { AnchorCard } from './AnchorCard';
import { Bot } from 'lucide-react';

// Issue #16 §4.3 — Stagger-in animation per card, pre-seeded anchors shown immediately
export function AnchorGrid() {
  const anchors    = useAnchorStore((s) => s.anchors);
  const legendPlan = useSessionStore((s) => s.legendPlan);
  const status     = useSessionStore((s) => s.status);

  const anchorIds = legendPlan.map((t) => t.anchorId);

  if (anchorIds.length === 0) {
    return (
      <div
        style={{
          display:        'flex',
          flexDirection:  'column',
          alignItems:     'center',
          justifyContent: 'center',
          padding:        '60px 24px',
          gap:            12,
          textAlign:      'center',
        }}
      >
        {/* Skeleton cards — pre-loading state (Issue #16 §4.5) */}
        {status === 'planning' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16, width: '100%' }}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="skeleton"
                style={{
                  height:       160,
                  borderRadius: '14px',
                  animationDelay: `${i * 150}ms`,
                }}
              />
            ))}
          </div>
        ) : (
          <>
            <div style={{ fontSize: 40 }}>🤖</div>
            <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: 14, maxWidth: 320 }}>
              Type your question below and click <strong style={{ color: 'white' }}>Run Legend</strong> to start your agent fleet
            </p>
          </>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        display:               'grid',
        gridTemplateColumns:   'repeat(auto-fill, minmax(300px, 1fr))',
        gap:                   16,
        padding:               '16px 0',
      }}
    >
      {anchorIds.map((id, i) => (
        <AnchorCard key={id} anchorId={id} delay={i * 120} />
      ))}
    </div>
  );
}
