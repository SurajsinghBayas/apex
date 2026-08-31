'use client';

import { LegendPanel             } from '@/components/session/LegendPanel';
import { LegendPlanPanel         } from '@/components/session/LegendPlanPanel';
import { AnchorGrid              } from '@/components/session/AnchorGrid';
import { TaskGraphView           } from '@/components/session/TaskGraphView';
import { MergedOutputPanel       } from '@/components/session/MergedOutputPanel';
import { AnchorDirectMessageModal } from '@/components/session/AnchorDirectMessageModal';
import { useUiStore              } from '@/store/uiStore';
import { useSessionStore         } from '@/store/sessionStore';
import Link from 'next/link';
import { ArrowLeft, GitBranch } from 'lucide-react';

/**
 * Session Workspace — frontend.md §4.3
 * Layout: 35% LegendPanel (left) / 65% AnchorGrid (right)
 * Topbar: ← Projects | Project name | Session ID | Graph View toggle
 */
export default function DashboardPage() {
  const viewMode   = useUiStore((s) => s.viewMode);
  const setViewMode = useUiStore((s) => s.setViewMode);
  const legendPlan = useSessionStore((s) => s.legendPlan);
  const status     = useSessionStore((s) => s.status);

  return (
    <div
      style={{
        display:       'flex',
        flexDirection: 'column',
        height:        '100%',
        overflow:      'hidden',
      }}
    >
      {/* ── Topbar — frontend.md §4.3 ── */}
      <div
        style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          padding:        '10px 20px',
          borderBottom:   '1px solid hsl(var(--border))',
          background:     'hsl(var(--card))',
          flexShrink:     0,
          gap:            16,
        }}
      >
        {/* Left: back + project name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link
            href="/"
            style={{
              display:        'flex',
              alignItems:     'center',
              gap:            4,
              fontSize:       12,
              color:          'hsl(var(--muted-foreground))',
              textDecoration: 'none',
              fontWeight:     500,
              transition:     'color 0.15s',
            }}
          >
            <ArrowLeft size={13} /> Projects
          </Link>
          <span style={{ color: 'hsl(var(--border))' }}>·</span>
          <span
            style={{
              fontSize:   13,
              fontWeight: 600,
              color:      'hsl(var(--foreground))',
              fontFamily: 'var(--font-display)',
            }}
          >
            Session Workspace
          </span>
          {legendPlan.length > 0 && (
            <>
              <span style={{ color: 'hsl(var(--border))' }}>·</span>
              <span style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}>
                {legendPlan.length} agent{legendPlan.length > 1 ? 's' : ''}
              </span>
            </>
          )}
        </div>

        {/* Right: Graph View button */}
        <button
          onClick={() => setViewMode(viewMode === 'graph' ? 'cards' : 'graph')}
          style={{
            display:      'flex',
            alignItems:   'center',
            gap:          5,
            padding:      '5px 12px',
            background:   viewMode === 'graph' ? 'hsl(var(--raised))' : 'transparent',
            border:       `1px solid ${viewMode === 'graph' ? 'hsl(var(--border-strong))' : 'hsl(var(--border))'}`,
            borderRadius: '6px',
            cursor:       'pointer',
            color:        viewMode === 'graph' ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
            fontSize:     12,
            fontWeight:   500,
            transition:   'all 0.15s',
          }}
        >
          <GitBranch size={12} /> Graph View
        </button>
      </div>

      {/* ── Main workspace — 35% / 65% split ── */}
      <div
        style={{
          display:   'flex',
          flex:      1,
          overflow:  'hidden',
          minHeight: 0,
        }}
      >
        {/* LEFT — Legend Panel (35%) */}
        <div
          style={{
            width:         '35%',
            minWidth:      280,
            maxWidth:      440,
            borderRight:   '1px solid hsl(var(--border))',
            display:       'flex',
            flexDirection: 'column',
            gap:           12,
            padding:       '16px',
            overflowY:     'auto',
          }}
        >
          {/* Input + status */}
          <LegendPanel />

          {/* Task plan (slides in once plan arrives) */}
          <LegendPlanPanel />

          {/* Merged output (final result) */}
          <MergedOutputPanel />
        </div>

        {/* RIGHT — Anchor Grid (65%) */}
        <div
          style={{
            flex:      1,
            overflowY: 'auto',
            padding:   '16px',
            minHeight: 0,
          }}
        >
          {viewMode === 'graph' ? (
            <div style={{ height: '100%', minHeight: 400 }}>
              <TaskGraphView />
            </div>
          ) : (
            <AnchorGrid />
          )}
        </div>
      </div>

      {/* Direct Message modal */}
      <AnchorDirectMessageModal />
    </div>
  );
}
