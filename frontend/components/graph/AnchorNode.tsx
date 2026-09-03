'use client';

import { Handle, Position } from '@xyflow/react';
import { AnchorStatus } from '@/store/anchorStore';

interface AnchorNodeData {
  anchorId:   string;
  name:       string;
  role?:      string;
  model:      string;
  status:     AnchorStatus;
  tokenCount: number;
  preview:    string;
  progress?:  number;
}

export function AnchorNode({ data }: { data: AnchorNodeData }) {
  const isRunning = data.status === 'running';
  const isDone    = data.status === 'done';
  const isWaiting = data.status === 'pending' || (data.status as string) === 'waiting';
  const isError   = data.status === 'error';

  // Node box styling per state
  const nodeStyle: React.CSSProperties = isRunning
    ? {
        border:     '1px solid hsl(var(--green))',
        background: 'hsl(var(--card))',
        boxShadow:  '0 0 14px hsl(var(--green) / 0.25)',
        opacity:    1,
      }
    : isDone
    ? {
        border:     '1px solid hsl(var(--green) / 0.35)',
        background: 'hsl(var(--card))',
        boxShadow:  'none',
        opacity:    1,
      }
    : isWaiting
    ? {
        border:     '1px solid hsl(var(--warning))',
        background: 'hsl(var(--card))',
        boxShadow:  '0 0 14px hsl(var(--warning) / 0.2)',
        opacity:    0.9,
      }
    : isError
    ? {
        border:     '1px solid hsl(var(--red))',
        background: 'hsl(var(--card))',
        boxShadow:  '0 0 14px hsl(var(--red) / 0.2)',
        opacity:    1,
      }
    : {
        border:     '1px solid hsl(var(--border))',
        background: 'hsl(var(--card))',
        boxShadow:  'none',
        opacity:    0.6,
      };

  const dotStyle: React.CSSProperties = isRunning
    ? { background: 'hsl(var(--green))', color: 'hsl(var(--green))' }
    : isDone
    ? { background: 'hsl(var(--green))', opacity: 0.5 }
    : isWaiting
    ? { background: 'hsl(var(--warning))' }
    : isError
    ? { background: 'hsl(var(--red))' }
    : { background: 'hsl(var(--muted-foreground))', opacity: 0.5 };

  return (
    <div
      style={{
        ...nodeStyle,
        borderRadius: '12px',
        padding:      '12px 14px',
        width:        200,
        position:     'relative',
        transition:   'all 0.2s ease',
      }}
    >
      {/* Input handle from Legend */}
      <Handle
        type="target"
        position={Position.Top}
        style={{
          background: isRunning ? 'hsl(var(--green))' : 'hsl(var(--border-strong))',
          border:     '2px solid hsl(var(--card))',
          width:      8,
          height:     8,
        }}
      />

      {/* Header with dot and name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
        <div
          style={{
            width:        7,
            height:       7,
            borderRadius: '50%',
            flexShrink:   0,
            ...dotStyle,
          }}
          className={isRunning ? 'animate-pulse' : ''}
        />
        <div
          style={{
            fontSize:     13,
            fontWeight:   700,
            color:        'hsl(var(--foreground))',
            fontFamily:   'var(--font-display)',
            overflow:     'hidden',
            textOverflow: 'ellipsis',
            whiteSpace:   'nowrap',
          }}
        >
          {data.name}
        </div>
      </div>

      {/* Role */}
      <div
        style={{
          fontSize:     10,
          color:        'hsl(var(--muted-foreground))',
          fontFamily:   'var(--font-mono)',
          marginBottom: 8,
          textTransform: 'lowercase',
        }}
      >
        {data.role || 'anchor agent'}
      </div>

      {/* Model badge: JetBrains Mono, teal */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span
          style={{
            background:   'hsl(var(--surface))',
            border:       '1px solid hsl(var(--border-strong))',
            borderRadius: '4px',
            padding:      '2px 6px',
            fontSize:     9.5,
            fontFamily:   'var(--font-mono)',
            color:        'hsl(var(--teal))',
          }}
        >
          {data.model || 'gpt-4o'}
        </span>
        <span style={{ fontSize: 9.5, fontFamily: 'var(--font-mono)', color: 'hsl(var(--muted-foreground))' }}>
          {data.status}
        </span>
      </div>

      {/* Progress bar */}
      <div
        style={{
          height:       3,
          background:   'hsl(var(--border))',
          borderRadius: 2,
          overflow:     'hidden',
        }}
      >
        <div
          style={{
            height:     '100%',
            width:      isDone ? '100%' : isRunning ? '65%' : '0%',
            background: isDone || isRunning ? 'hsl(var(--green))' : 'transparent',
            borderRadius: 2,
            transition: 'width 0.4s ease',
          }}
        />
      </div>

      {/* Output handle for dependency chain */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          background: isDone ? 'hsl(var(--green))' : 'hsl(var(--border-strong))',
          border:     '2px solid hsl(var(--card))',
          width:      8,
          height:     8,
        }}
      />
    </div>
  );
}
