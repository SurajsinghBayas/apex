'use client';

import { Handle, Position } from '@xyflow/react';

// Custom LegendNode per Master Enhancement Prompt
export function LegendNode({ data }: { data: { label?: string; status?: string; model?: string } }) {
  return (
    <div
      style={{
        width:        170,
        background:   'hsl(var(--indigo) / 0.1)',
        border:       '1px solid hsl(var(--indigo))',
        borderRadius: '12px',
        padding:      '12px 14px',
        boxShadow:    '0 0 20px hsl(var(--indigo) / 0.25)',
        position:     'relative',
      }}
    >
      {/* Output handle to anchors */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          background: 'hsl(var(--indigo))',
          border:     '2px solid hsl(var(--card))',
          width:      8,
          height:     8,
        }}
      />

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
          Legend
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
        {data.model || 'groq · llama-3.3-70b'}
      </div>
    </div>
  );
}
