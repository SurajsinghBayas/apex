'use client';

import { use, useEffect, useState } from 'react';
import { AgentStatusSidebar } from '@/components/session/AgentStatusSidebar';
import { AnchorGrid          } from '@/components/session/AnchorGrid';
import { SessionGraph       } from '@/components/session/SessionGraph';
import { LiveOutputStream   } from '@/components/session/LiveOutputStream';
import { BottomStatusBar    } from '@/components/session/BottomStatusBar';
import { LegendPanel        } from '@/components/session/LegendPanel';
import { LegendPlanPanel    } from '@/components/session/LegendPlanPanel';
import { MergedOutputPanel  } from '@/components/session/MergedOutputPanel';
import { AnchorDirectMessageModal } from '@/components/session/AnchorDirectMessageModal';
import { useSessionStore    } from '@/store/sessionStore';
import { useSessionStream   } from '@/hooks/useSessionStream';
import { GitBranch, LayoutGrid, FileText, ScrollText, Crown } from 'lucide-react';

type Tab = 'graph' | 'cards' | 'outputs' | 'audit';

const TABS: { id: Tab; icon: typeof GitBranch; label: string }[] = [
  { id: 'graph',   icon: GitBranch,  label: 'Graph'   },
  { id: 'cards',   icon: LayoutGrid, label: 'Team'    },
  { id: 'outputs', icon: FileText,   label: 'Outputs' },
  { id: 'audit',   icon: ScrollText, label: 'Audit'   },
];

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function SessionPage({ params }: PageProps) {
  const { id: sessionId } = use(params);
  const [activeTab, setActiveTab] = useState<Tab>('graph');

  const setSessionId = useSessionStore((s) => s.setSessionId);

  useEffect(() => {
    setSessionId(sessionId);
  }, [sessionId, setSessionId]);

  useSessionStream(sessionId);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Mission header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 16px',
          borderBottom: '1px solid hsl(var(--border))',
          background: 'hsl(var(--card))',
          flexShrink: 0,
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <div
            className="animate-captain-glow"
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: 'hsl(var(--captain) / 0.12)',
              border: '1px solid hsl(var(--captain) / 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'hsl(var(--captain))',
              flexShrink: 0,
            }}
          >
            <Crown size={14} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'hsl(var(--foreground))' }}>
              Mission Control
            </div>
            <div style={{ fontSize: 10, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}>
              sid: {sessionId.slice(0, 8)} · Legend is coordinating
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 2, background: 'hsl(var(--surface))', border: '1px solid hsl(var(--border))', borderRadius: 8, padding: 3 }}>
          {TABS.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              id={`session-tab-${id}`}
              onClick={() => setActiveTab(id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 12px',
                background: activeTab === id ? 'hsl(var(--raised))' : 'transparent',
                border: `1px solid ${activeTab === id ? 'hsl(var(--border-strong))' : 'transparent'}`,
                borderRadius: 6,
                cursor: 'pointer',
                color: activeTab === id ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
                fontWeight: activeTab === id ? 600 : 400,
                fontSize: 12,
                transition: 'all 0.15s',
                fontFamily: 'var(--font-sans)',
                whiteSpace: 'nowrap',
              }}
            >
              <Icon size={12} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main area */}
      <div
        style={{
          display: 'flex',
          flex: 1,
          overflow: 'hidden',
          minHeight: 0,
        }}
      >
        {/* LEFT — team status */}
        <AgentStatusSidebar />

        {/* CENTER */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            minWidth: 0,
            borderRight: '1px solid hsl(var(--border))',
          }}
        >
          <div style={{ flex: 1, overflow: 'hidden', minHeight: 0, position: 'relative' }}>
            {activeTab === 'graph' && (
              <div style={{ width: '100%', height: '100%' }}>
                <SessionGraph />
              </div>
            )}

            {activeTab === 'cards' && (
              <div
                style={{
                  display: 'flex',
                  height: '100%',
                  overflow: 'hidden',
                }}
              >
                {/* Captain panel */}
                <div
                  style={{
                    width: '35%',
                    minWidth: 260,
                    maxWidth: 420,
                    borderRight: '1px solid hsl(var(--border))',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    padding: '16px',
                    overflowY: 'auto',
                  }}
                >
                  <LegendPanel />
                  <LegendPlanPanel />
                  <MergedOutputPanel />
                </div>

                {/* Team grid */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
                  <AnchorGrid />
                </div>
              </div>
            )}

            {activeTab === 'outputs' && (
              <div style={{ height: '100%', overflow: 'hidden' }}>
                <LiveOutputStream />
              </div>
            )}

            {activeTab === 'audit' && (
              <div style={{ height: '100%', overflowY: 'auto', padding: 16 }}>
                <AuditTabInline sessionId={sessionId} />
              </div>
            )}
          </div>

          <InterruptToast />
        </div>

        {/* RIGHT — live stream */}
        <div
          id="session-right-panel"
          style={{
            width: 320,
            minWidth: 280,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          <LiveOutputStream />
        </div>
      </div>

      <BottomStatusBar />
      <AnchorDirectMessageModal />
    </div>
  );
}

function AuditTabInline({ sessionId }: { sessionId: string }) {
  return (
    <div>
      <div
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.07em',
          color: 'hsl(var(--muted-foreground))',
          textTransform: 'uppercase',
          fontFamily: 'var(--font-mono)',
          marginBottom: 12,
        }}
      >
        Mission audit — <span style={{ color: 'hsl(var(--foreground))' }}>{sessionId}</span>
      </div>
      <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}>
        No events yet. Events will appear here as the mission runs.
      </p>
    </div>
  );
}

function InterruptToast() {
  const warnings = useSessionStore((s) => s.warnings);
  if (warnings.length === 0) return null;

  const latest = warnings[warnings.length - 1];
  return (
    <div
      className="animate-slide-in-up"
      style={{
        margin: '0 12px 8px',
        padding: '8px 14px',
        background: 'hsl(var(--amber) / 0.1)',
        border: '1px solid hsl(var(--amber) / 0.35)',
        borderRadius: 8,
        fontSize: 12,
        color: 'hsl(var(--amber))',
        fontFamily: 'var(--font-mono)',
        flexShrink: 0,
      }}
    >
      ↯ {latest.message}
    </div>
  );
}
