'use client';

import { useSessionStore } from '@/store/sessionStore';
import { Sparkles, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'framer-motion';

// MergedOutputPanel — frontend.md §7 (fade-in scale animation when session completes)
export function MergedOutputPanel() {
  const mergedOutput = useSessionStore((s) => s.mergedOutput);
  const status       = useSessionStore((s) => s.status);
  const [copied, setCopied] = useState(false);

  if (status !== 'done' || !mergedOutput) return null;

  async function handleCopy() {
    await navigator.clipboard.writeText(mergedOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    // frontend.md §7 — merged output appearing: scale 0.98 → 1 + fade
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      style={{
        border:       '1px solid hsl(var(--primary) / 0.3)',
        borderRadius: '12px',
        background:   'hsl(var(--surface))',
        overflow:     'hidden',
        flexShrink:   0,
      }}
    >
      {/* Header */}
      <div
        style={{
          padding:        '12px 16px',
          background:     'hsl(var(--primary) / 0.06)',
          borderBottom:   '1px solid hsl(var(--primary) / 0.2)',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={15} color="hsl(var(--primary))" />
          <div>
            <h3
              style={{
                fontSize:   13,
                fontWeight: 700,
                color:      'hsl(var(--foreground))',
                fontFamily: 'var(--font-display)',
              }}
            >
              Combined Results
            </h3>
            <p style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
              Synthesized from all agents
            </p>
          </div>
        </div>

        <button
          onClick={handleCopy}
          style={{
            background:   'hsl(var(--raised))',
            border:       '1px solid hsl(var(--border))',
            borderRadius: '6px',
            padding:      '5px 12px',
            cursor:       'pointer',
            color:        'hsl(var(--muted-foreground))',
            fontSize:     11,
            fontWeight:   500,
            display:      'flex',
            alignItems:   'center',
            gap:          5,
            transition:   'all 0.15s',
          }}
        >
          {copied ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
        </button>
      </div>

      {/* Content */}
      <div
        style={{
          padding:    '16px',
          fontSize:   13,
          lineHeight: 1.8,
          color:      'hsl(var(--foreground))',
          whiteSpace: 'pre-wrap',
          wordBreak:  'break-word',
          maxHeight:  '400px',
          overflowY:  'auto',
        }}
      >
        {mergedOutput}
      </div>
    </motion.div>
  );
}
