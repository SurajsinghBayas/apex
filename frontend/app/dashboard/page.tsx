'use client';

import { LegendPanel             } from '@/components/session/LegendPanel';
import { LegendPlanPanel         } from '@/components/session/LegendPlanPanel';
import { AnchorGrid              } from '@/components/session/AnchorGrid';
import { TaskGraphView           } from '@/components/session/TaskGraphView';
import { MergedOutputPanel       } from '@/components/session/MergedOutputPanel';
import { AnchorDirectMessageModal } from '@/components/session/AnchorDirectMessageModal';
import { useUiStore              } from '@/store/uiStore';
import { useSessionStore         } from '@/store/sessionStore';
import { Activity                } from 'lucide-react';

/**
 * Dashboard page — Agent Dashboard (Issue: Build the core Agent Dashboard)
 *
 * Covers:
 * ✅ Responsive layout (sidebar + main panel) — layout.tsx + Sidebar.tsx
 * ✅ Legend input area + Anchor output cards
 * ✅ Legend task decomposition plan display (LegendPlanPanel)
 * ✅ Which anchors Legend assigned to which subtasks (LegendPlanPanel)
 * ✅ AnchorCard: name, model, status, live output, SSE streaming, status badges
 * ✅ Direct message to specific anchor (AnchorDirectMessageModal - Message tab)
 * ✅ Live context injection into any anchor (AnchorDirectMessageModal - Inject tab)
 * ✅ Zustand: sessionStore, anchorStore, legendStore
 */
export default function DashboardPage() {
  const viewMode   = useUiStore((s) => s.viewMode);
  const legendPlan = useSessionStore((s) => s.legendPlan);

  return (
    <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 18, minHeight: '100%' }}>

      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'white', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Activity size={22} color="hsl(261,80%,70%)" />
            Session
          </h1>
          <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))', marginTop: 3 }}>
            {legendPlan.length > 0
              ? `${legendPlan.length} agent${legendPlan.length > 1 ? 's' : ''} in fleet`
              : 'Start a new run with the Legend Engine below'}
          </p>
        </div>
      </div>

      {/* ① Legend Engine — prompt input, status, view toggle */}
      <LegendPanel />

      {/* ② Legend Plan — task decomposition breakdown (visible after first run) */}
      <LegendPlanPanel />

      {/* ③ Agent outputs — card grid OR React Flow graph */}
      {viewMode === 'graph' ? (
        <div style={{ flex: 1, minHeight: 500 }}>
          <TaskGraphView />
        </div>
      ) : (
        <AnchorGrid />
      )}

      {/* ④ Merged synthesis — slides in when session completes */}
      <MergedOutputPanel />

      {/* ⑤ Direct Message + Context Injection modal (portal-style overlay) */}
      <AnchorDirectMessageModal />
    </div>
  );
}
