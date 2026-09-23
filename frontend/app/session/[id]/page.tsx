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
import { useAnchorStore } from '@/store/anchorStore';
import { useLegendStore } from '@/store/legendStore';
import { useSessionStream   } from '@/hooks/useSessionStream';
import { AuthGate } from '@/components/AuthGate';
import { api } from '@/lib/api';
import Link from 'next/link';
import { GitBranch, LayoutGrid, FileText, ScrollText, Crown } from 'lucide-react';

type Tab = 'graph' | 'cards' | 'outputs' | 'audit';

const TABS: { id: Tab; icon: typeof GitBranch; label: string }[] = [
  { id: 'graph',   icon: GitBranch,  label: 'Map'       },
  { id: 'cards',   icon: LayoutGrid, label: 'Desks'     },
  { id: 'outputs', icon: FileText,   label: 'Notebooks' },
  { id: 'audit',   icon: ScrollText, label: 'Detention' },
];

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function SessionPage({ params }: PageProps) {
  const { id: sessionId } = use(params);
  return (
    <AuthGate>
      <SessionWorkspace sessionId={sessionId} />
    </AuthGate>
  );
}

function SessionWorkspace({ sessionId }: { sessionId: string }) {
  const [activeTab, setActiveTab] = useState<Tab>('graph');

  const setSessionId = useSessionStore((s) => s.setSessionId);

  useEffect(() => {
    setSessionId(sessionId);
  }, [sessionId, setSessionId]);

  useSessionStream(sessionId);

  // Revisit support: rebuild the whole room from saved state so a
  // reload (or a late arrival) still shows desks, the report card,
  // and any question the Teacher asked while you were away.
  // Finished / questioned rooms open on the Desks tab so the content
  // is visible instead of an empty map.
  useEffect(() => {
    if (sessionId.startsWith('demo-')) return;
    let cancelled = false;
    api.sessions.details(sessionId).then(({ session: row, desks }) => {
      if (cancelled) return;
      const s = useSessionStore.getState();
      const legend = useLegendStore.getState();
      s.setPrompt(row.userInput ?? '');
      if (row.mergeStrategy) s.setMergeStrategy(row.mergeStrategy);

      if (desks.length > 0) {
        const { initAnchors } = useAnchorStore.getState();
        initAnchors(
          desks
            .filter((d) => d.anchorId)
            .map((d) => ({
              anchorId: d.anchorId as string,
              name: d.anchorName ?? d.anchorRole ?? 'Student',
              persona: d.anchorName ?? d.anchorRole ?? 'Student',
              model: d.model ?? '',
              provider: d.provider ?? undefined,
              systemPrompt: d.title,
            }))
        );
        const { updateAnchor } = useAnchorStore.getState();
        for (const d of desks) {
          if (!d.anchorId) continue;
          if (d.status === 'done' && d.output) {
            updateAnchor(d.anchorId, { status: 'done', output: d.output });
          } else if (d.status === 'failed' || d.status === 'skipped') {
            updateAnchor(d.anchorId, { status: 'error', error: d.status === 'skipped' ? 'Skipped — an upstream task failed' : 'This desk failed' });
          } else if (d.status === 'running') {
            updateAnchor(d.anchorId, { status: 'running' });
          }
        }
        s.setLegendPlan(
          desks
            .filter((d) => d.anchorId)
            .map((d) => ({
              anchorId: d.anchorId as string,
              persona: d.anchorName ?? d.anchorRole ?? 'Student',
              model: d.model ?? '',
              provider: d.provider ?? undefined,
              task: d.title,
            }))
        );
      }

      if (row.mergedOutput) {
        s.setMergedOutput(row.mergedOutput);
        s.setStatus('done');
        setActiveTab('cards');
      } else if (row.status === 'awaiting_clarification') {
        s.setStatus('awaiting_clarification');
        const q = row.clarification ?? 'The Teacher has a question — send a follow-up on the chalkboard.';
        s.addLegendMessage({ type: 'clarify', message: q });
        legend.addThought({ type: 'clarify', message: q });
        setActiveTab('cards');
      }
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [sessionId]);

  // Old demo fallback ids (demo-…) never connected to anything.
  // Say so plainly instead of showing an empty classroom.
  if (sessionId.startsWith('demo-')) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', padding: 24 }}>
        <div className="index-card" style={{ maxWidth: 420, borderRadius: 10, padding: '24px', textAlign: 'center' }}>
          <div className="font-hand" style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>
            That class never started
          </div>
          <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))', marginBottom: 16, lineHeight: 1.6 }}>
            This link was created while the Teacher was unreachable, so nothing ran here.
          </p>
          <Link
            href="/session/new"
            style={{
              display: 'inline-block',
              padding: '10px 22px',
              background: 'hsl(var(--primary))',
              color: 'hsl(var(--primary-foreground))',
              borderRadius: 8,
              fontWeight: 700,
              fontSize: 13,
              textDecoration: 'none',
            }}
          >
            Start a real class
          </Link>
        </div>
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
            style={{
              width: 30,
              height: 30,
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
            <Crown size={14} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="font-hand" style={{ fontSize: 21, fontWeight: 700, color: 'hsl(var(--foreground))', lineHeight: 1 }}>
              Classroom
            </div>
            <div style={{ fontSize: 10, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}>
              class {sessionId.slice(0, 8)} · Teacher is in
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
        Detention slips — <span style={{ color: 'hsl(var(--foreground))' }}>{sessionId}</span>
      </div>
      <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}>
        Clean record. Slips will appear here as class runs.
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
