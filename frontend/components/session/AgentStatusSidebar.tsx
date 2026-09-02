'use client';

import { useAnchorStore } from '@/store/anchorStore';
import { useSessionStore } from '@/store/sessionStore';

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
    case 'running': return 'Running';
    case 'done':    return 'Done';
    case 'error':   return 'Failed';
    default:        return 'Waiting';
  }
}

export function AgentStatusSidebar() {
  const anchorMap    = useAnchorStore((s) => s.anchors);
  const totalTokens  = useSessionStore((s) => s.totalTokens  ?? 0);
  const totalCostUsd = useSessionStore((s) => s.totalCostUsd ?? 0);

  const anchors      = Object.values(anchorMap);
  const tokenBudget  = 100_000; // mock budget ceiling
  const budgetPct    = Math.min(100, (totalTokens / tokenBudget) * 100);

  return (
    <aside
      style={{
        width:         220,
        minWidth:      220,
        background:    'hsl(var(--card))',
        borderRight:   '1px solid hsl(var(--border))',
        display:       'flex',
        flexDirection: 'column',
        overflow:      'hidden',
        flexShrink:    0,
      }}
    >
      {/* Section header */}
      <div
        style={{
          padding:      '14px 14px 10px',
          borderBottom: '1px solid hsl(var(--border))',
          flexShrink:   0,
        }}
      >
        <div
          style={{
            fontSize:      10,
            fontWeight:    700,
            letterSpacing: '0.08em',
            color:         'hsl(var(--muted-foreground))',
            textTransform: 'uppercase',
            fontFamily:    'var(--font-mono)',
          }}
        >
          Anchors — this session
        </div>
      </div>

      {/* Agent list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
        {anchors.length === 0 ? (
          <div
            style={{
              padding:   '20px 14px',
              fontSize:  12,
              color:     'hsl(var(--muted-foreground))',
              textAlign: 'center',
            }}
          >
            No agents yet
          </div>
        ) : (
          anchors.map((anchor) => (
            <div
              key={anchor.anchorId}
              style={{
                display:    'flex',
                alignItems: 'center',
                gap:        10,
                padding:    '7px 14px',
                transition: 'background 0.12s',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'hsl(var(--raised))'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
            >
              {/* Status dot */}
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div
                  style={{
                    width:        8,
                    height:       8,
                    borderRadius: '50%',
                    background:   statusDotColor(anchor.status as AnchorStatus),
                  }}
                />
                {anchor.status === 'running' && (
                  <div
                    className="animate-dot-pulse"
                    style={{
                      position:     'absolute',
                      inset:        0,
                      borderRadius: '50%',
                      background:   'hsl(var(--green))',
                    }}
                  />
                )}
              </div>

              {/* Name + role badge */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize:     12,
                    fontWeight:   600,
                    color:        'hsl(var(--foreground))',
                    fontFamily:   'var(--font-display)',
                    overflow:     'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace:   'nowrap',
                  }}
                >
                  {anchor.name}
                </div>
                <div
                  style={{
                    fontSize:   10,
                    color:      'hsl(var(--muted-foreground))',
                    fontFamily: 'var(--font-mono)',
                    marginTop:  1,
                  }}
                >
                  {anchor.persona}
                </div>
              </div>

              {/* Status label */}
              <span
                style={{
                  fontSize:   10,
                  fontWeight: 500,
                  color:      statusDotColor(anchor.status as AnchorStatus),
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

      {/* Token budget progress bar */}
      <div
        style={{
          padding:    '12px 14px',
          borderTop:  '1px solid hsl(var(--border))',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display:        'flex',
            justifyContent: 'space-between',
            alignItems:     'center',
            marginBottom:   6,
          }}
        >
          <span
            style={{
              fontSize:   10,
              color:      'hsl(var(--muted-foreground))',
              fontFamily: 'var(--font-mono)',
            }}
          >
            Token budget
          </span>
          <span
            style={{
              fontSize:   10,
              color:      budgetPct > 80 ? 'hsl(var(--red))' : 'hsl(var(--muted-foreground))',
              fontFamily: 'var(--font-mono)',
            }}
          >
            {totalTokens.toLocaleString()} / {tokenBudget.toLocaleString()}
          </span>
        </div>

        {/* Track */}
        <div
          style={{
            height:       4,
            borderRadius: 2,
            background:   'hsl(var(--border))',
            overflow:     'hidden',
          }}
        >
          <div
            style={{
              height:     '100%',
              width:      `${budgetPct}%`,
              background: budgetPct > 80
                ? 'hsl(var(--red))'
                : budgetPct > 50
                  ? 'hsl(var(--amber))'
                  : 'hsl(var(--primary))',
              borderRadius: 2,
              transition:   'width 0.4s ease',
            }}
          />
        </div>

        {/* Cost in JetBrains Mono */}
        {totalCostUsd > 0 && (
          <div
            style={{
              marginTop:  6,
              fontSize:   10,
              fontFamily: 'var(--font-mono)',
              color:      'hsl(var(--muted-foreground))',
            }}
          >
            ${totalCostUsd.toFixed(4)} used
          </div>
        )}
      </div>
    </aside>
  );
}
