'use client';

import { useState } from 'react';
import { useAnchorStore } from '@/store/anchorStore';
import { useUiStore } from '@/store/uiStore';
import { useUserMode } from '@/hooks/useUserMode';
import { AnchorStatusDot } from './AnchorStatusDot';
import { ChevronDown, ChevronUp, MessageSquare, Sparkles } from 'lucide-react';
import { providerMeta } from '@/lib/providers';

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
  const { isPro } = useUserMode();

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
      className="animate-stagger-in index-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        animationDelay: `${delay}ms`,
        border: `1px solid ${borderColor}`,
        borderRadius: '6px',
        overflow: 'hidden',
        transition: 'border-color 0.25s',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        transform: 'rotate(-0.3deg)',
      }}
    >
      {/* Tape corner */}
      <span
        className="tape-strip"
        aria-hidden
        style={{
          position: 'absolute',
          top: -10,
          left: '50%',
          transform: 'translateX(-50%) rotate(2deg)',
          zIndex: 1,
        }}
      />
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div className="font-hand" style={{ fontWeight: 700, fontSize: 19, color: 'hsl(var(--foreground))', lineHeight: 1.1 }}>
              {anchor.name}
            </div>
            {isDone && (
              <span className="animate-star-pop" title="Gold star — nicely done" style={{ display: 'inline-flex', color: 'hsl(var(--star))', flexShrink: 0 }}>
                <Sparkles size={14} />
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3, minWidth: 0 }}>
            {isPro && anchor.provider && (
              <span
                style={{
                  padding: '1px 7px',
                  borderRadius: 4,
                  fontSize: 9,
                  fontWeight: 700,
                  fontFamily: 'var(--font-mono)',
                  background: providerMeta(anchor.provider).bg,
                  color: providerMeta(anchor.provider).color,
                  border: `1px solid ${providerMeta(anchor.provider).color}30`,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                {providerMeta(anchor.provider).label}
              </span>
            )}
            {isPro && (
              <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={anchor.model}>
                {anchor.model}
              </div>
            )}
          </div>
        </div>

        {/* Inject context — only on hover while running (spec §4.3) */}
        {isRunning && hovered && (
          <button
            onClick={() => openModal('anchor-detail', anchorId)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 10px',
              background: 'hsl(var(--surface))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: 11,
              fontWeight: 500,
              color: 'hsl(var(--muted-foreground))',
              transition: 'all 0.15s',
              whiteSpace: 'nowrap',
            }}
            title="Slip this student a note"
          >
            <MessageSquare size={11} />
            Pass a note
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
              {isRunning ? 'Scribbling away…' : 'Waiting for the bell…'}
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

        {/* Token count — pro users only */}
        {isPro && (expanded || isDone) && anchor.tokenCount > 0 && (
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
          </div>
        )}
      </div>
    </div>
  );
}
