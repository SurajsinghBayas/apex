'use client';

import { useSessionStore } from '@/store/sessionStore';
import { Copy, Check, Sparkles, Crown } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'framer-motion';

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
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="ruled-paper"
      style={{
        border: '1px solid hsl(var(--border-strong))',
        borderRadius: 8,
        overflow: 'hidden',
        flexShrink: 0,
        boxShadow: '0 8px 20px hsl(24 30% 20% / 0.12)',
        position: 'relative',
      }}
    >
      {/* Grade stamp */}
      <div
        className="animate-star-pop"
        style={{
          position: 'absolute',
          top: 10,
          right: 12,
          width: 52,
          height: 52,
          borderRadius: '50%',
          border: '3px double hsl(var(--error))',
          color: 'hsl(var(--error))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'var(--font-hand)',
          fontWeight: 700,
          fontSize: 22,
          transform: 'rotate(10deg)',
          background: 'hsl(var(--card) / 0.7)',
          zIndex: 1,
        }}
      >
        A+
      </div>
      {/* Header */}
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '2px solid hsl(var(--error) / 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: 'hsl(var(--star) / 0.15)',
              border: '1px solid hsl(var(--star) / 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'hsl(32 100% 32%)',
            }}
          >
            <Crown size={14} />
          </div>
          <div>
            <h3
              className="font-hand"
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: 'hsl(var(--foreground))',
                lineHeight: 1,
              }}
            >
              Report Card
            </h3>
            <p style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
              Graded by the Teacher · <Sparkles size={9} style={{ display: 'inline', color: 'hsl(var(--star))' }} /> gold star work
            </p>
          </div>
        </div>

        <button
          onClick={handleCopy}
          style={{
            background: 'hsl(var(--raised))',
            border: '1px solid hsl(var(--border))',
            borderRadius: 6,
            padding: '5px 12px',
            cursor: 'pointer',
            color: 'hsl(var(--muted-foreground))',
            fontSize: 11,
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            transition: 'all 0.15s',
          }}
        >
          {copied ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
        </button>
      </div>

      {/* Content */}
      <div
        style={{
          padding: '16px',
          fontSize: 13,
          lineHeight: 1.8,
          color: 'hsl(var(--foreground))',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          maxHeight: 400,
          overflowY: 'auto',
        }}
      >
        {mergedOutput}
      </div>
    </motion.div>
  );
}
