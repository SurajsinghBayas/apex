'use client';

import { useSessionStore } from '@/store/sessionStore';
import { AnchorCard } from './AnchorCard';
import { Crown } from 'lucide-react';

export function AnchorGrid() {
  const legendPlan = useSessionStore((s) => s.legendPlan);
  const status     = useSessionStore((s) => s.status);

  const anchorIds = legendPlan.map((t) => t.anchorId);

  if (anchorIds.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px 24px',
          gap: 14,
          textAlign: 'center',
        }}
      >
        {status === 'planning' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16, width: '100%' }}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="skeleton"
                style={{
                  height: 160,
                  borderRadius: 14,
                  animationDelay: `${i * 150}ms`,
                }}
              />
            ))}
          </div>
        ) : (
          <>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                background: 'hsl(var(--captain) / 0.1)',
                border: '1px solid hsl(var(--captain) / 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'hsl(var(--captain))',
              }}
            >
              <Crown size={22} />
            </div>
            <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: 14, maxWidth: 340, lineHeight: 1.6 }}>
              Write a lesson on the <strong style={{ color: 'hsl(var(--captain))' }}>chalkboard</strong> on the left.
              The Teacher will seat the right students and they&apos;ll appear here at their desks.
            </p>
          </>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: 16,
        padding: '16px 0',
      }}
    >
      {anchorIds.map((id, i) => (
        <AnchorCard key={id} anchorId={id} delay={i * 120} />
      ))}
    </div>
  );
}
