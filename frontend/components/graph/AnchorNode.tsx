'use client';

import { Handle, Position } from '@xyflow/react';
import { Bot } from 'lucide-react';
import { AnchorStatus } from '@/store/anchorStore';
import { StatusBadge } from '@/components/ui/StatusBadge';

interface AnchorNodeData {
  anchorId:   string;
  name:       string;
  model:      string;
  status:     AnchorStatus;
  tokenCount: number;
  preview:    string;
  color?:     string;
}

// Issue #15 §1.4 — Custom AnchorNode. Define nodeTypes OUTSIDE component to prevent remount flicker.
export function AnchorNode({ data }: { data: AnchorNodeData }) {
  const accentColor = data.color ?? 'hsl(261 80% 60%)';
  const isRunning = data.status === 'running';

  return (
    <div
      style={{
        background:   'hsl(217 33% 10%)',
        border:       `1.5px solid ${isRunning ? accentColor : 'hsl(217 33% 20%)'}`,
        borderRadius: '12px',
        padding:      '12px 14px',
        minWidth:     '200px',
        maxWidth:     '220px',
        boxShadow:    isRunning
          ? `0 0 20px ${accentColor}40, 0 4px 12px rgba(0,0,0,0.4)`
          : '0 2px 8px rgba(0,0,0,0.3)',
        transition: 'border-color 0.3s, box-shadow 0.3s',
      }}
    >
      {/* Input handle from Legend */}
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: accentColor, border: '2px solid white', width: 10, height: 10 }}
      />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div
          style={{
            background:   `${accentColor}25`,
            borderRadius: '8px',
            padding:      '5px',
            display:      'flex',
          }}
        >
          <Bot size={15} color={accentColor} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize:     13,
              fontWeight:   600,
              color:        'white',
              whiteSpace:   'nowrap',
              overflow:     'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {data.name}
          </div>
          <div style={{ fontSize: 10, color: 'hsl(215 20% 50%)', marginTop: 1 }}>
            {data.model}
          </div>
        </div>
      </div>

      {/* Status */}
      <StatusBadge status={data.status} size="sm" />

      {/* Live preview */}
      {data.preview && (
        <div
          style={{
            marginTop:   8,
            fontSize:    10,
            color:       'hsl(215 20% 60%)',
            overflow:    'hidden',
            display:     '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            lineHeight:  1.5,
          }}
        >
          {data.preview}
          {isRunning && (
            <span className="animate-cursor-blink" style={{ color: accentColor }}>▌</span>
          )}
        </div>
      )}

      {/* Token counter */}
      {data.tokenCount > 0 && (
        <div style={{ marginTop: 6, fontSize: 10, color: 'hsl(215 20% 40%)' }}>
          {data.tokenCount.toLocaleString()} tokens
        </div>
      )}
    </div>
  );
}
