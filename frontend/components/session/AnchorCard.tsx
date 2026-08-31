'use client';

import { useState } from 'react';
import { useAnchorStore } from '@/store/anchorStore';
import { useUiStore } from '@/store/uiStore';
import { AnchorStatusDot } from './AnchorStatusDot';
import { ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';

interface AnchorCardProps {
  anchorId: string;
  delay?:   number;
}

// AnchorCard — frontend.md §4.3
// Status dot: grey(idle) → pulsing blue(running) → green(done) → red(error)
// Output: font-mono text-sm, streaming cursor ▋ at end while running
// "inject context" button only visible on hover while running
export function AnchorCard({ anchorId, delay = 0 }: AnchorCardProps) {
  const [expanded,  setExpanded]  = useState(false);
  const [hovered,   setHovered]   = useState(false);

  const anchor    = useAnchorStore((s) => s.anchors[anchorId]);
  const openModal = useUiStore((s) => s.openModal);

  if (!anchor) return null;

  const isRunning = anchor.status === 'running';
  const isDone    = anchor.status === 'done';
  const isError   = anchor.status === 'error';

  // Border color follows status
  const borderColor = isRunning
    ? 'hsl(var(--status-running) / 0.4)'
    : isDone
      ? 'hsl(var(--status-done) / 0.3)'
      : isError
        ? 'hsl(var(--status-error) / 0.3)'
        : 'hsl(var(--border))';

  return (
    <div
      className="animate-stagger-in"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        animationDelay: `${delay}ms`,
        border:         `1px solid ${borderColor}`,
        borderRadius:   '12px',       // rounded-xl per spec
        background:     'hsl(var(--card))',
        overflow:       'hidden',
        transition:     'border-color 0.25s',
        display:        'flex',
        flexDirection:  'column',
      }}
    >
      {/* ── Status accent bar ── */}
      <div
        style={{
          height:     2,
          background: isRunning
            ? 'hsl(var(--status-running))'
            : isDone
              ? 'hsl(var(--status-done))'
              : isError
                ? 'hsl(var(--status-error))'
                : 'hsl(var(--border))',
          transition: 'background 0.25s',
        }}
      />

      {/* ── Header ── */}
      <div style={{ padding: '12px 14px 8px', display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Status dot */}
        <AnchorStatusDot status={anchor.status} size={8} />

        {/* Name + model */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 13, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>
            {anchor.name}
          </div>
          <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)', marginTop: 1 }}>
            {anchor.model}
          </div>
        </div>

        {/* Inject context — only on hover while running (spec §4.3) */}
        {isRunning && hovered && (
          <button
            onClick={() => openModal('anchor-detail', anchorId)}
            style={{
              display:      'flex',
              alignItems:   'center',
              gap:          4,
              padding:      '4px 10px',
              background:   'hsl(var(--surface))',
              border:       '1px solid hsl(var(--border))',
              borderRadius: '6px',
              cursor:       'pointer',
              fontSize:     11,
              fontWeight:   500,
              color:        'hsl(var(--muted-foreground))',
              transition:   'all 0.15s',
              whiteSpace:   'nowrap',
            }}
          >
            <MessageSquare size={11} />
            Send a message
          </button>
        )}

        {/* Expand / collapse */}
        <button
          onClick={() => setExpanded((e) => !e)}
          style={{
            background:   'transparent',
            border:       'none',
            borderRadius: '6px',
            padding:      '4px',
            cursor:       'pointer',
            color:        'hsl(var(--muted-foreground))',
            display:      'flex',
            flexShrink:   0,
          }}
        >
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
      </div>

      {/* ── Output body ── */}
      <div
        style={{
          padding:    '0 14px 12px',
          flex:       1,
        }}
      >
        <div
          style={{
            background:  'hsl(var(--surface))',
            border:      '1px solid hsl(var(--border-subtle))',
            borderRadius: '8px',
            padding:     '10px 12px',
            minHeight:   expanded ? '180px' : '72px',
            maxHeight:   expanded ? '360px' : '72px',
            overflowY:   'auto',
            fontFamily:  'var(--font-mono)',       // spec §4.3 — font-mono text-sm
            fontSize:    12,
            lineHeight:  1.7,
            color:       anchor.output ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
            transition:  'max-height 0.25s ease, min-height 0.25s ease',
            whiteSpace:  'pre-wrap',
            wordBreak:   'break-word',
          }}
        >
          {anchor.output || (
            <span style={{ opacity: 0.5 }}>
              {isRunning ? 'Receiving response…' : 'Waiting for task…'}
            </span>
          )}
          {/* Streaming cursor — only while running, at end of text */}
          {isRunning && (
            <span
              className="animate-cursor-blink"
              style={{ color: 'hsl(var(--foreground))', fontWeight: 'normal' }}
            >
              ▋
            </span>
          )}
        </div>

        {/* Error panel */}
        {isError && anchor.error && (
          <div
            style={{
              marginTop:    8,
              background:   'hsl(var(--status-error) / 0.08)',
              border:       '1px solid hsl(var(--status-error) / 0.3)',
              borderRadius: '6px',
              padding:      '8px 12px',
              fontSize:     12,
              color:        'hsl(var(--status-error))',
            }}
          >
            {anchor.error}
          </div>
        )}

        {/* Token count (shown when expanded or done) */}
        {(expanded || isDone) && anchor.tokenCount > 0 && (
          <div
            style={{
              marginTop:   6,
              fontSize:    10,
              color:       'hsl(var(--muted-foreground))',
              fontFamily:  'var(--font-mono)',
              display:     'flex',
              gap:         12,
            }}
          >
            <span>{anchor.tokenCount.toLocaleString()} tokens</span>
            {anchor.startedAt && (
              <span>{((Date.now() - anchor.startedAt) / 1000).toFixed(1)}s</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
