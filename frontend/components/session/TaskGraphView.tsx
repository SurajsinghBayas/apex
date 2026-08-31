'use client';

import { useEffect, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
  type Node,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useSessionStore } from '@/store/sessionStore';
import { useAnchorStore  } from '@/store/anchorStore';
import { LegendNode      } from '@/components/graph/LegendNode';
import { AnchorNode      } from '@/components/graph/AnchorNode';
import { applyDagreLayout } from '@/lib/graph/layout';

// CRITICAL: Define nodeTypes OUTSIDE the component.
// If defined inside, React creates a new object every render →
// React Flow treats all nodes as new → nodes remount → flickering disaster (Issue #15 §1.4)
const nodeTypes = {
  legend: LegendNode,
  anchor: AnchorNode,
} as const;

export function TaskGraphView() {
  const legendPlan = useSessionStore((s) => s.legendPlan);
  const anchors    = useAnchorStore((s) => s.anchors);

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  // Build graph from SSE plan event (Issue #15 §1.7)
  useEffect(() => {
    if (!legendPlan.length) return;

    const legendNode: Node = {
      id:       'legend',
      type:     'legend',
      data:     { label: 'Orchestrator', status: 'done', model: 'gpt-4o' },
      position: { x: 0, y: 0 },
    };

    const anchorNodes: Node[] = legendPlan.map((task) => ({
      id:       task.anchorId,
      type:     'anchor',
      data: {
        anchorId:   task.anchorId,
        name:       task.persona,
        model:      task.model,
        status:     anchors[task.anchorId]?.status ?? 'idle',
        tokenCount: anchors[task.anchorId]?.tokenCount ?? 0,
        preview:    (anchors[task.anchorId]?.output ?? '').slice(-80),
        color:      anchors[task.anchorId]?.color,
      },
      position: { x: 0, y: 0 },
    }));

    const newEdges: Edge[] = legendPlan.map((task) => ({
      id:       `legend-${task.anchorId}`,
      source:   'legend',
      target:   task.anchorId,
      animated: anchors[task.anchorId]?.status === 'running',
      style: {
        stroke:      anchors[task.anchorId]?.status === 'running' ? '#f59e0b' : 'hsl(217 33% 30%)',
        strokeWidth: 2,
      },
    }));

    const laidOut = applyDagreLayout([legendNode, ...anchorNodes], newEdges);
    setNodes(laidOut);
    setEdges(newEdges);
  }, [legendPlan, anchors, setNodes, setEdges]);

  // Update node data live on token events without re-running layout (Issue #15 §1.7)
  useEffect(() => {
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id === 'legend' || !anchors[n.id]) return n;
        const anchor = anchors[n.id];
        return {
          ...n,
          data: {
            ...n.data,
            status:     anchor.status,
            tokenCount: anchor.tokenCount,
            preview:    anchor.output.slice(-80),
          },
        };
      })
    );

    setEdges((prev) =>
      prev.map((e) => {
        const status = anchors[e.target]?.status;
        return {
          ...e,
          animated: status === 'running',
          style: {
            ...e.style,
            stroke: status === 'running' ? '#f59e0b' : 'hsl(217 33% 30%)',
          },
        };
      })
    );
  }, [anchors, setNodes, setEdges]);

  const isEmpty = legendPlan.length === 0;

  return (
    <div className="w-full h-full min-h-[500px] rounded-xl overflow-hidden" style={{ border: '1px solid hsl(var(--border))' }}>
      {isEmpty ? (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3" style={{ background: 'hsl(var(--background))' }}>
          <div style={{ fontSize: 40 }}>🕸️</div>
          <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: 14 }}>
            Task graph will appear here when you run the Legend
          </p>
        </div>
      ) : (
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          proOptions={{ hideAttribution: true }}
          style={{ background: 'hsl(var(--background))' }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="hsl(217 33% 20%)"
          />
          <Controls
            style={{
              background: 'hsl(var(--card))',
              border:     '1px solid hsl(var(--border))',
            }}
          />
          <MiniMap
            nodeColor={(n) => {
              if (n.id === 'legend') return 'hsl(261 80% 50%)';
              const s = (n.data as { status?: string }).status;
              if (s === 'running') return 'hsl(var(--status-running))';
              if (s === 'done')    return 'hsl(var(--status-done))';
              if (s === 'error')   return 'hsl(var(--status-error))';
              return 'hsl(217 33% 25%)';
            }}
            style={{
              background: 'hsl(var(--card))',
              border:     '1px solid hsl(var(--border))',
            }}
          />
        </ReactFlow>
      )}
    </div>
  );
}
