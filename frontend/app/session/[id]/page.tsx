'use client';

import { use, useEffect, useState } from 'react';
import { AgentStatusSidebar } from '@/components/session/AgentStatusSidebar';
import { AnchorGrid          } from '@/components/session/AnchorGrid';
import { SessionGraph       } from '@/components/session/SessionGraph';
import { LiveOutputStream   } from '@/components/session/LiveOutputStream';
// BottomStatusBar is now rendered globally via AppShell > GlobalStatusBar
import { LegendPanel        } from '@/components/session/LegendPanel';
import { LegendPlanPanel    } from '@/components/session/LegendPlanPanel';
import { MergedOutputPanel  } from '@/components/session/MergedOutputPanel';
import { AnchorDirectMessageModal } from '@/components/session/AnchorDirectMessageModal';
import { useSessionStore    } from '@/store/sessionStore';
import { useSessionStream   } from '@/hooks/useSessionStream';
import { GitBranch, LayoutGrid, FileText, ScrollText } from 'lucide-react';

type Tab = 'graph' | 'cards' | 'outputs' | 'audit';

const TABS: { id: Tab; icon: typeof GitBranch; label: string }[] = [
  { id: 'graph',   icon: GitBranch,  label: 'Graph'    },
  { id: 'cards',   icon: LayoutGrid, label: 'Anchors'  },
  { id: 'outputs', icon: FileText,   label: 'Outputs'  },
  { id: 'audit',   icon: ScrollText, label: 'Audit'    },
];

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function SessionPage({ params }: PageProps) {
  const { id: sessionId } = use(params);
  const [activeTab, setActiveTab] = useState<Tab>('graph');

  const setSessionId = useSessionStore((s) => s.setSessionId);

  // Wire session ID into store on mount
  useEffect(() => {
    setSessionId(sessionId);
  }, [sessionId, setSessionId]);

  // Connect SSE for this session
  useSessionStream(sessionId);

  return (
    <div
      style={{
        display:       'flex',
        flexDirection: 'column',
        height:        '100%',
        overflow:      'hidden',
      }}
    >
      {/* ── Tab bar above the graph ── */}
      <div
        style={{
          display:        'flex',
          alignItems:     'center',
          gap:            0,
          borderBottom:   '1px solid hsl(var(--border))',
          background:     'hsl(var(--card))',
          padding:        '0 16px',
          flexShrink:     0,
          height:         40,
        }}
      >
        {TABS.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            id={`session-tab-${id}`}
            onClick={() => setActiveTab(id)}
            style={{
              display:      'flex',
              alignItems:   'center',
              gap:          5,
              padding:      '0 14px',
              height:       '100%',
              background:   'transparent',
              border:       'none',
              borderBottom: activeTab === id
                ? '2px solid hsl(var(--indigo))'
                : '2px solid transparent',
              cursor:       'pointer',
              color:        activeTab === id
                ? 'hsl(var(--ice))'
                : 'hsl(var(--muted-foreground))',
              fontWeight:   activeTab === id ? 600 : 400,
              fontSize:     12,
              transition:   'all 0.15s',
              fontFamily:   'var(--font-sans)',
              whiteSpace:   'nowrap',
            }}
          >
            <Icon size={12} />
            {label}
          </button>
        ))}
      </div>

      {/* ── Main 3-panel area ── */}
      <div
        style={{
          display:  'flex',
          flex:     1,
          overflow: 'hidden',
          minHeight: 0,
        }}
      >
        {/* LEFT — Agent status sidebar (220px) */}
        <AgentStatusSidebar />

        {/* CENTER — Main panel (flexible) */}
        <div
          style={{
            flex:          1,
            display:       'flex',
            flexDirection: 'column',
            overflow:      'hidden',
            minWidth:      0,
            borderRight:   '1px solid hsl(var(--border))',
          }}
        >
          {/* Tab content */}
          <div style={{ flex: 1, overflow: 'hidden', minHeight: 0, position: 'relative' }}>
            {/* Graph tab */}
            {activeTab === 'graph' && (
              <div style={{ width: '100%', height: '100%' }}>
                <SessionGraph />
              </div>
            )}

            {/* Anchors/Cards tab — original session workspace */}
            {activeTab === 'cards' && (
              <div
                style={{
                  display:       'flex',
                  height:        '100%',
                  overflow:      'hidden',
                }}
              >
                {/* Left: legend panel */}
                <div
                  style={{
                    width:         '35%',
                    minWidth:      260,
                    maxWidth:      420,
                    borderRight:   '1px solid hsl(var(--border))',
                    display:       'flex',
                    flexDirection: 'column',
                    gap:           12,
                    padding:       '16px',
                    overflowY:     'auto',
                  }}
                >
                  <LegendPanel />
                  <LegendPlanPanel />
                  <MergedOutputPanel />
                </div>

                {/* Right: anchor grid */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
                  {/* Import anchor grid inline to avoid circular deps */}
                  <AnchorGridInline />
                </div>
              </div>
            )}

            {/* Outputs tab — full-width output stream */}
            {activeTab === 'outputs' && (
              <div style={{ height: '100%', overflow: 'hidden' }}>
                <LiveOutputStream />
              </div>
            )}

            {/* Audit tab — simple log */}
            {activeTab === 'audit' && (
              <div style={{ height: '100%', overflowY: 'auto', padding: 16 }}>
                <AuditTabInline sessionId={sessionId} />
              </div>
            )}
          </div>

          {/* Interrupt toast area — bottom of center panel */}
          <InterruptToast />
        </div>

        {/* RIGHT — Live output stream panel (320px) */}
        <div
          id="session-right-panel"
          style={{
            width:         320,
            minWidth:      280,
            display:       'flex',
            flexDirection: 'column',
            overflow:      'hidden',
            flexShrink:    0,
          }}
        >
          <LiveOutputStream />
        </div>
      </div>

      {/* Bottom status bar rendered globally in AppShell */}

      {/* Direct message modal */}
      <AnchorDirectMessageModal />
    </div>
  );
}

/* ─── Inline anchor grid ─────────── */
function AnchorGridInline() {
  return <AnchorGrid />;
}

/* ─── Inline audit log for the session audit tab ──────────── */
function AuditTabInline({ sessionId }: { sessionId: string }) {
  return (
    <div>
      <div
        style={{
          fontSize:      11,
          fontWeight:    700,
          letterSpacing: '0.07em',
          color:         'hsl(var(--muted-foreground))',
          textTransform: 'uppercase',
          fontFamily:    'var(--font-mono)',
          marginBottom:  12,
        }}
      >
        Session audit — <span style={{ color: 'hsl(var(--foreground))' }}>{sessionId}</span>
      </div>
      <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}>
        No events yet. Events will appear here as the session runs.
      </p>
    </div>
  );
}

/* ─── Interrupt toast — amber banner when user injects context */
function InterruptToast() {
  const warnings = useSessionStore((s) => s.warnings);
  if (warnings.length === 0) return null;

  const latest = warnings[warnings.length - 1];
  return (
    <div
      className="animate-slide-in-up"
      style={{
        position:     'absolute',
        bottom:       20,
        left:         '50%',
        transform:    'translateX(-50%)',
        background:   'hsl(var(--warning) / 0.12)',
        border:       '1px solid hsl(var(--warning) / 0.4)',
        borderRadius: '8px',
        padding:      '8px 16px',
        fontSize:     11,
        color:        'hsl(var(--warning))',
        fontFamily:   'var(--font-mono)',
        zIndex:       50,
        whiteSpace:   'nowrap',
        boxShadow:    '0 4px 20px rgba(0, 0, 0, 0.25)',
        pointerEvents: 'none',
      }}
    >
      ↯ {latest.message}
    </div>
  );
}
