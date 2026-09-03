'use client';

import { useCallback, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  useNodesState,
  useEdgesState,
  addEdge,
  type NodeProps,
  type EdgeProps,
  type Connection,
  getBezierPath,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useAnchorStore } from '@/store/anchorStore';
import { useSessionStore } from '@/store/sessionStore';

/* ─────────────────────────────────────────────────────────── */
/*  STATUS HELPERS                                             */
/* ─────────────────────────────────────────────────────────── */
function statusColor(status: string): string {
  switch (status) {
    case 'running': return 'hsl(var(--green))';
    case 'done':    return 'hsl(var(--status-done))';
    case 'error':   return 'hsl(var(--red))';
    case 'idle':    return 'hsl(var(--status-idle))';
    default:        return 'hsl(var(--border))';
  }
}
function statusBorderOpacity(status: string): string {
  switch (status) {
    case 'running': return '0.6';
    case 'done':    return '0.4';
    case 'error':   return '0.7';
    default:        return '1';
  }
}

/* ─────────────────────────────────────────────────────────── */
/*  LEGEND NODE — indigo border + glow, orchestrator label    */
/* ─────────────────────────────────────────────────────────── */
function LegendNode({ data }: NodeProps) {
  const model = String(data.model ?? 'groq · llama-3.3-70b');
  return (
    <div
      style={{
        width:        170,
        background:   'rgba(108, 99, 255, 0.06)',
        border:       '1px solid hsl(var(--indigo))',
        borderRadius: '12px',
        padding:      '12px 14px',
        boxShadow:    '0 0 20px rgba(108, 99, 255, 0.2)',
        position:     'relative',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
        {/* Pulsing indigo dot */}
        <div
          className="animate-pulse"
          style={{
            width:        8,
            height:       8,
            borderRadius: '50%',
            background:   'hsl(var(--indigo))',
            color:        'hsl(var(--indigo))',
            flexShrink:   0,
          }}
        />
        <div
          style={{
            fontSize:      13,
            fontWeight:    800,
            fontFamily:    'var(--font-display)',
            color:         'hsl(var(--foreground))',
            letterSpacing: '-0.01em',
          }}
        >
          {String(data.label ?? 'Legend')}
        </div>
      </div>

      <div
        style={{
          fontSize:     9.5,
          fontFamily:   'var(--font-mono)',
          color:        'hsl(var(--muted-foreground))',
          marginBottom: 8,
          lineHeight:   1.3,
        }}
      >
        orchestrator · boss agent
      </div>

      <div
        style={{
          display:      'inline-block',
          background:   'hsl(var(--card))',
          border:       '1px solid hsl(var(--indigo) / 0.3)',
          borderRadius: '4px',
          padding:      '2px 6px',
          fontSize:     9.5,
          fontFamily:   'var(--font-mono)',
          color:        'hsl(var(--indigo))',
        }}
      >
        {model}
      </div>

      <Handle type="source" position={Position.Bottom} style={{ background: 'hsl(var(--indigo))' }} />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  ANCHOR NODE — status-aware, model badge, progress bar     */
/* ─────────────────────────────────────────────────────────── */
function AnchorNode({ data }: NodeProps) {
  const status    = String(data.status ?? 'idle');
  const model     = String(data.model  ?? '');
  const label     = String(data.label  ?? '');
  const progress  = Number(data.progress ?? 0);
  const isRunning = status === 'running';
  const isDone    = status === 'done';

  const borderColor = (() => {
    if (status === 'running') return `hsl(var(--green) / ${statusBorderOpacity(status)})`;
    if (status === 'done')    return `hsl(var(--status-done) / 0.4)`;
    if (status === 'error')   return `hsl(var(--red) / 0.6)`;
    if (status === 'idle')    return 'hsl(var(--border))';
    return `hsl(var(--warning) / 0.5)`;   // waiting/queued
  })();

  return (
    <div
      className={isRunning ? 'animate-green-glow' : ''}
      style={{
        background:   'hsl(var(--card))',
        border:       `1.5px solid ${borderColor}`,
        borderRadius: '10px',
        padding:      '12px 14px',
        minWidth:     160,
        position:     'relative',
        opacity:      status === 'pending' ? 0.5 : 1,
        transition:   'border-color 0.3s, opacity 0.3s',
      }}
    >
      <Handle type="target" position={Position.Top}    style={{ background: borderColor }} />
      <Handle type="source" position={Position.Bottom} style={{ background: borderColor }} />

      {/* Status ring + name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        {/* Status dot */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <div
            style={{
              width:        8,
              height:       8,
              borderRadius: '50%',
              background:   statusColor(status),
            }}
          />
          {isRunning && (
            <div
              className="animate-status-pulse"
              style={{
                position:     'absolute',
                inset:        0,
                borderRadius: '50%',
                background:   'hsl(var(--green))',
              }}
            />
          )}
        </div>

        <div
          style={{
            fontSize:   12,
            fontWeight: 700,
            color:      'hsl(var(--foreground))',
            fontFamily: 'var(--font-display)',
          }}
        >
          {label}
        </div>
      </div>

      {/* Model badge — teal, JetBrains Mono */}
      {model && (
        <div
          style={{
            display:      'inline-block',
            padding:      '2px 7px',
            background:   'hsl(var(--teal) / 0.12)',
            border:       '1px solid hsl(var(--teal) / 0.3)',
            borderRadius: '4px',
            fontSize:     9,
            fontFamily:   'var(--font-mono)',
            color:        'hsl(var(--teal))',
            marginBottom: 8,
            maxWidth:     '100%',
            overflow:     'hidden',
            textOverflow: 'ellipsis',
            whiteSpace:   'nowrap',
          }}
        >
          {model}
        </div>
      )}

      {/* Progress bar */}
      <div
        style={{
          height:       3,
          borderRadius: 2,
          background:   'hsl(var(--border))',
          overflow:     'hidden',
        }}
      >
        <div
          style={{
            height:     '100%',
            width:      `${Math.min(100, progress)}%`,
            background: isDone
              ? 'hsl(var(--status-done))'
              : status === 'error'
                ? 'hsl(var(--red))'
                : 'hsl(var(--green))',
            borderRadius:   2,
            transition:     'width 0.4s ease',
          }}
        />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  ANIMATED EDGE — dashed, colored by dependency type        */
/* ─────────────────────────────────────────────────────────── */
function AnimatedEdge({
  id,
  sourceX, sourceY,
  targetX, targetY,
  sourcePosition, targetPosition,
  data,
  markerEnd,
}: EdgeProps) {
  const [edgePath] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition });

  const color = data?.type === 'orchestrator'
    ? 'hsl(var(--indigo) / 0.6)'
    : 'hsl(var(--border-strong))';

  return (
    <>
      <path
        id={id}
        d={edgePath}
        fill="none"
        stroke={color}
        strokeWidth={data?.type === 'orchestrator' ? 2 : 1.5}
        strokeDasharray="6 4"
        markerEnd={markerEnd as string | undefined}
        style={{
          strokeDashoffset: 0,
          animation: 'dash-flow 1.2s linear infinite',
        }}
      />
      <style>{`
        @keyframes dash-flow {
          to { stroke-dashoffset: -20; }
        }
      `}</style>
    </>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  NODE / EDGE TYPE MAPS                                      */
/* ─────────────────────────────────────────────────────────── */
const nodeTypes = {
  legendNode: LegendNode,
  anchorNode: AnchorNode,
} as const;

const edgeTypes = {
  animatedEdge: AnimatedEdge,
} as const;

/* ─────────────────────────────────────────────────────────── */
/*  SESSION GRAPH — main export                               */
/* ─────────────────────────────────────────────────────────── */
export function SessionGraph() {
  const anchorMap = useAnchorStore((s) => s.anchors);
  const tasks     = useSessionStore((s) => s.legendPlan);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const onConnect = useCallback(
    (params: Connection) => setEdges((e) => addEdge(params, e)),
    [setEdges],
  );

  // Rebuild graph whenever anchors or tasks change
  useEffect(() => {
    const anchorList = Object.values(anchorMap);
    if (anchorList.length === 0) return;

    const LEGEND_X = 300;
    const LEGEND_Y = 40;
    const COL_W    = 200;
    const START_X  = Math.max(0, LEGEND_X - ((anchorList.length - 1) * COL_W) / 2);
    const ANCHOR_Y = 220;

    const newNodes = [
      {
        id:   'legend',
        type: 'legendNode',
        position: { x: LEGEND_X, y: LEGEND_Y },
        data: { label: 'Legend' },
      },
      ...anchorList.map((anchor, i) => ({
        id:   anchor.anchorId,
        type: 'anchorNode',
        position: { x: START_X + i * COL_W, y: ANCHOR_Y },
        data: {
          label:    anchor.name,
          model:    anchor.model,
          status:   anchor.status,
          progress: anchor.status === 'done'    ? 100
                  : anchor.status === 'running' ? 60
                  : 0,
        },
      })),
    ];

    const newEdges = anchorList.map((anchor) => ({
      id:     `legend->${anchor.anchorId}`,
      source: 'legend',
      target: anchor.anchorId,
      type:   'animatedEdge',
      data:   { type: 'orchestrator' },
    }));

    // Dependency edges from tasks
    const depEdges = tasks.flatMap((task) =>
      (task.dependsOn ?? []).map((dep: string) => ({
        id:     `dep-${dep}->${task.anchorId}`,
        source: dep,
        target: task.anchorId,
        type:   'animatedEdge',
        data:   { type: 'dependency' },
      }))
    );

    setNodes(newNodes as Parameters<typeof setNodes>[0]);
    setEdges([...newEdges, ...depEdges] as Parameters<typeof setEdges>[0]);
  }, [anchorMap, tasks, setNodes, setEdges]);

  return (
    <div className="dot-grid-bg" style={{ width: '100%', height: '100%', borderRadius: '8px', overflow: 'hidden' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.4}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={32} size={1} color="hsl(var(--border) / 0.4)" />
        <Controls
          style={{
            background:   'hsl(var(--card))',
            border:       '1px solid hsl(var(--border))',
            borderRadius: '8px',
          }}
        />
      </ReactFlow>
    </div>
  );
}
