'use client';

import { useAnchorStore } from '@/store/anchorStore';
import { useSessionStore } from '@/store/sessionStore';
import { Crown } from 'lucide-react';

type AnchorStatus = 'idle' | 'running' | 'done' | 'error';

function statusDotColor(status: AnchorStatus): string {
  switch (status) {
    case 'running': return 'hsl(var(--green))';
    case 'done':    return 'hsl(var(--status-done))';
    case 'error':   return 'hsl(var(--red))';
    default:        return 'hsl(var(--status-idle))';
  }
}

function statusLabel(status: AnchorStatus): string {
  switch (status) {
    case 'running': return 'Working';
    case 'done':    return 'Gold star';
    case 'error':   return 'Needs help';
    default:        return 'Seated';
  }
}

export function AgentStatusSidebar() {
  const anchorMap    = useAnchorStore((s) => s.anchors);
  const totalTokens  = useSessionStore((s) => s.totalTokens  ?? 0);
  const totalCostUsd = useSessionStore((s) => s.totalCostUsd ?? 0);

  const anchors      = Object.values(anchorMap);
  const tokenBudget  = 100_000;
  const budgetPct    = Math.min(100, (totalTokens / tokenBudget) * 100);

  return (
    <aside
      style={{
        width: 232,
        minWidth: 232,
        background: 'hsl(var(--card))',
        borderRight: '1px solid hsl(var(--border))',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {/* Captain header */}
      <div
        style={{
          padding: '12px 14px',
          borderBottom: '1px solid hsl(var(--border))',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            background: 'hsl(var(--chalkboard))',
            border: '2px solid hsl(var(--chalkboard-edge))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'hsl(var(--chalk))',
            flexShrink: 0,
          }}
        >
          <Crown size={13} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>
            Teacher
          </div>
          <div style={{ fontSize: 9, color: 'hsl(var(--captain))', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Legend · in class
          </div>
        </div>
      </div>

      {/* Section header */}
      <div
        style={{
          padding: '12px 14px 8px',
          flexShrink: 0,
        }}
      >
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: 'hsl(var(--muted-foreground))',
              textTransform: 'uppercase',
              fontFamily: 'var(--font-mono)',
            }}
          >
            Attendance — this class
          </div>
      </div>

      {/* Agent list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 0 8px' }}>
        {anchors.length === 0 ? (
          <div
            style={{
              padding: '20px 14px',
              fontSize: 12,
              color: 'hsl(var(--muted-foreground))',
              textAlign: 'center',
            }}
          >
            No students seated yet
          </div>
        ) : (
          anchors.map((anchor) => (
            <div
              key={anchor.anchorId}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '7px 14px',
                transition: 'background 0.12s',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'hsl(var(--raised))'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
            >
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: statusDotColor(anchor.status as AnchorStatus),
                  }}
                />
                {anchor.status === 'running' && (
                  <div
                    className="animate-dot-pulse"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: '50%',
                      background: 'hsl(var(--green))',
                    }}
                  />
                )}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'hsl(var(--foreground))',
                    fontFamily: 'var(--font-display)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {anchor.name}
                </div>
                <div
                  style={{
                    fontSize: 10,
                    color: 'hsl(var(--muted-foreground))',
                    fontFamily: 'var(--font-mono)',
                    marginTop: 1,
                  }}
                >
                  {anchor.persona}
                </div>
              </div>

              <span
                style={{
                  fontSize: 10,
                  fontWeight: 500,
                  color: statusDotColor(anchor.status as AnchorStatus),
                  fontFamily: 'var(--font-mono)',
                  flexShrink: 0,
                }}
              >
                {statusLabel(anchor.status as AnchorStatus)}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Token budget */}
      <div
        style={{
          padding: '12px 14px',
          borderTop: '1px solid hsl(var(--border))',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 6,
          }}
        >
          <span
            style={{
              fontSize: 10,
              color: 'hsl(var(--muted-foreground))',
              fontFamily: 'var(--font-mono)',
            }}
          >
            Pencil supply
          </span>
          <span
            style={{
              fontSize: 10,
              color: budgetPct > 80 ? 'hsl(var(--red))' : 'hsl(var(--muted-foreground))',
              fontFamily: 'var(--font-mono)',
            }}
          >
            {totalTokens.toLocaleString()} / {tokenBudget.toLocaleString()}
          </span>
        </div>

        <div
          style={{
            height: 4,
            borderRadius: 2,
            background: 'hsl(var(--border))',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${budgetPct}%`,
              background: budgetPct > 80
                ? 'hsl(var(--red))'
                : budgetPct > 50
                  ? 'hsl(var(--amber))'
                  : 'hsl(var(--captain))',
              borderRadius: 2,
              transition: 'width 0.4s ease',
            }}
          />
        </div>

        {totalCostUsd > 0 && (
          <div
            style={{
              marginTop: 6,
              fontSize: 10,
              fontFamily: 'var(--font-mono)',
              color: 'hsl(var(--muted-foreground))',
            }}
          >
            ${totalCostUsd.toFixed(4)} used
          </div>
        )}
      </div>
    </aside>
  );
}
