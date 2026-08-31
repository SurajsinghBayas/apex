'use client';

import { useSessionStore } from '@/store/sessionStore';
import { Sparkles, Copy, Check } from 'lucide-react';
import { useState } from 'react';

export function MergedOutputPanel() {
  const mergedOutput = useSessionStore((s) => s.mergedOutput);
  const status       = useSessionStore((s) => s.status);
  const [copied, setCopied]  = useState(false);

  if (status !== 'done' || !mergedOutput) return null;

  async function handleCopy() {
    await navigator.clipboard.writeText(mergedOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      className="animate-slide-in-up"
      style={{
        marginTop:    20,
        border:       '1.5px solid hsl(261 80% 40% / 0.5)',
        borderRadius: '16px',
        background:   'linear-gradient(180deg, hsl(261 60% 9%), hsl(217 33% 8%))',
        overflow:     'hidden',
        boxShadow:    '0 0 40px hsl(261 80% 50% / 0.15)',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding:     '14px 20px',
          background:  'hsl(261 80% 12% / 0.6)',
          borderBottom: '1px solid hsl(261 80% 30% / 0.3)',
          display:     'flex',
          alignItems:  'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Sparkles size={18} color="hsl(261,80%,70%)" />
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'white' }}>Legend Synthesis</h3>
            <p style={{ fontSize: 11, color: 'hsl(261,50%,60%)' }}>Combined output from all agents</p>
          </div>
        </div>
        <button
          onClick={handleCopy}
          style={{
            background:   'hsl(261 80% 20% / 0.5)',
            border:       '1px solid hsl(261 80% 40% / 0.4)',
            borderRadius: '8px',
            padding:      '6px 12px',
            cursor:       'pointer',
            color:        'hsl(261,80%,75%)',
            fontSize:     12,
            fontWeight:   500,
            display:      'flex',
            alignItems:   'center',
            gap:          6,
            transition:   'all 0.2s',
          }}
        >
          {copied ? <><Check size={13} /> Copied!</> : <><Copy size={13} /> Copy</>}
        </button>
      </div>

      {/* Content */}
      <div
        style={{
          padding:   '20px',
          fontSize:  14,
          lineHeight: 1.8,
          color:     'hsl(var(--foreground))',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          maxHeight: '400px',
          overflowY: 'auto',
        }}
      >
        {mergedOutput}
      </div>
    </div>
  );
}
