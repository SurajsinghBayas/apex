'use client';

import { Handle, Position } from '@xyflow/react';
import { Cpu } from 'lucide-react';
import { StatusBadge } from '@/components/ui/StatusBadge';

// Issue #15 §1.4 — Custom LegendNode (ALWAYS define nodeTypes outside component)
export function LegendNode({ data }: { data: { label: string; status: string; model?: string } }) {
  return (
    <div
      style={{
        background: 'linear-gradient(135deg, hsl(261 80% 18%), hsl(261 60% 12%))',
        border:      '1.5px solid hsl(261 80% 45%)',
        borderRadius: '12px',
        padding:      '14px 18px',
        minWidth:     '200px',
        boxShadow:    '0 0 24px hsl(261 80% 40% / 0.3), 0 4px 16px rgba(0,0,0,0.4)',
      }}
    >
      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: 'hsl(261 80% 60%)', border: '2px solid hsl(261 80% 80%)', width: 10, height: 10 }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div
          style={{
            background: 'hsl(261 80% 60% / 0.2)',
            borderRadius: '8px',
            padding: '6px',
            display: 'flex',
          }}
        >
          <Cpu size={16} color="hsl(261,80%,75%)" />
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: 'hsl(261,80%,75%)', textTransform: 'uppercase' }}>
            LEGEND
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'white', marginTop: 1 }}>
            {data.label}
          </div>
        </div>
      </div>

      {data.model && (
        <div style={{ fontSize: 11, color: 'hsl(261,50%,65%)', background: 'hsl(261,40%,12%)', borderRadius: 6, padding: '2px 8px', display: 'inline-block' }}>
          {data.model}
        </div>
      )}
    </div>
  );
}
