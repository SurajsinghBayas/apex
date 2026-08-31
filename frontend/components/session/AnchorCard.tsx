'use client';

import { useState } from 'react';
import { useAnchorStore } from '@/store/anchorStore';
import { useUiStore } from '@/store/uiStore';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Bot, ChevronDown, ChevronUp, Clock, Hash, MessageSquare, FlaskConical } from 'lucide-react';

interface AnchorCardProps {
  anchorId: string;
  delay?:   number;
}

export function AnchorCard({ anchorId, delay = 0 }: AnchorCardProps) {
  const [expanded, setExpanded] = useState(false);

  // Per-anchor Zustand selector — only THIS card re-renders on its token event (Issue #15 §2.4)
  const anchor = useAnchorStore((s) => s.anchors[anchorId]);
  const openModal = useUiStore((s) => s.openModal);

  if (!anchor) return null;

  const isRunning   = anchor.status === 'running';
  const isDone      = anchor.status === 'done';
  const isError     = anchor.status === 'error';
  const accentColor = anchor.color ?? 'hsl(261,80%,60%)';

  const elapsedSec = anchor.startedAt
    ? ((Date.now() - anchor.startedAt) / 1000).toFixed(1)
    : null;

  return (
    <div
      className="animate-stagger-in"
      style={{
        animationDelay: `${delay}ms`,
        border:         `1.5px solid ${isRunning ? accentColor + '60' : 'hsl(var(--border))'}`,
        borderRadius:   '14px',
        background:     'hsl(var(--card))',
        overflow:       'hidden',
        transition:     'border-color 0.3s, box-shadow 0.3s',
        boxShadow:      isRunning
          ? `0 0 20px ${accentColor}25, 0 4px 20px rgba(0,0,0,0.3)`
          : '0 2px 12px rgba(0,0,0,0.2)',
        display:        'flex',
        flexDirection:  'column',
      }}
    >
      {/* Top accent bar */}
      <div style={{ height: 3, background: isRunning ? accentColor : isDone ? 'hsl(var(--status-done))' : isError ? 'hsl(var(--status-error))' : 'hsl(var(--border))' }} />

      {/* Header */}
      <div style={{ padding: '14px 16px 10px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          style={{
            background:   `${accentColor}20`,
            border:       `1px solid ${accentColor}40`,
            borderRadius: '10px',
            padding:      '8px',
            display:      'flex',
            flexShrink:   0,
          }}
        >
          <Bot size={18} color={accentColor} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, fontSize: 15, color: 'white' }}>
              {anchor.name}
            </span>
            <StatusBadge status={anchor.status} size="sm" />
          </div>
          <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', marginTop: 2 }}>
            {anchor.model}
          </div>
        </div>

        {/* Expand/collapse */}
        <button
          onClick={() => setExpanded((e) => !e)}
          title="Expand output"
          style={{
            background:   'hsl(var(--secondary))',
            border:       '1px solid hsl(var(--border))',
            borderRadius: '8px',
            padding:      '5px',
            cursor:       'pointer',
            color:        'hsl(var(--muted-foreground))',
            display:      'flex',
            flexShrink:   0,
            transition:   'background 0.2s',
          }}
        >
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {/* Output body */}
      <div style={{ padding: '0 16px 12px', flex: 1 }}>
        <div
          style={{
            background:   'hsl(var(--muted) / 0.5)',
            border:       '1px solid hsl(var(--border))',
            borderRadius: '10px',
            padding:      '12px',
            minHeight:    expanded ? '200px' : '80px',
            maxHeight:    expanded ? '380px' : '80px',
            overflowY:    'auto',
            fontFamily:   'var(--font-sans)',
            fontSize:     13,
            lineHeight:   1.7,
            color:        anchor.output ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
            transition:   'max-height 0.3s ease',
            whiteSpace:   'pre-wrap',
            wordBreak:    'break-word',
          }}
        >
          {anchor.output || (
            <span style={{ opacity: 0.5 }}>
              {isRunning ? 'Receiving response…' : 'Waiting for task…'}
            </span>
          )}
          {isRunning && (
            <span className="animate-cursor-blink" style={{ color: accentColor, fontWeight: 'bold' }}>▌</span>
          )}
        </div>

        {/* Error panel */}
        {isError && anchor.error && (
          <div
            style={{
              marginTop:    8,
              background:   'hsl(var(--destructive) / 0.1)',
              border:       '1px solid hsl(var(--destructive) / 0.4)',
              borderRadius: '8px',
              padding:      '8px 12px',
              fontSize:     12,
              color:        'hsl(var(--destructive))',
            }}
          >
            ⚠️ {anchor.error}
          </div>
        )}

        {/* Stats */}
        {(expanded || isDone) && anchor.tokenCount > 0 && (
          <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
              <Hash size={11} />
              <span>{anchor.tokenCount.toLocaleString()} tokens</span>
            </div>
            {elapsedSec && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
                <Clock size={11} />
                <span>{elapsedSec}s</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── Action footer: Direct Message + Context Injection ─── */}
      {/* Issue requirement: "Allow user to send a direct message to a specific anchor"  */}
      {/* Issue requirement: "Allow live context injection into any anchor"              */}
      <div
        style={{
          padding:        '8px 12px',
          borderTop:      '1px solid hsl(var(--border))',
          display:        'flex',
          gap:            6,
          background:     'hsl(var(--muted) / 0.2)',
        }}
      >
        <button
          onClick={() => openModal('anchor-detail', anchorId)}
          title="Send a direct message to this anchor"
          style={{
            flex:         1,
            display:      'flex',
            alignItems:   'center',
            justifyContent: 'center',
            gap:          5,
            padding:      '6px 8px',
            background:   'hsl(var(--secondary))',
            border:       '1px solid hsl(var(--border))',
            borderRadius: '8px',
            cursor:       'pointer',
            fontSize:     11,
            fontWeight:   500,
            color:        'hsl(var(--muted-foreground))',
            transition:   'all 0.2s',
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget;
            el.style.borderColor = accentColor + '60';
            el.style.color = accentColor;
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget;
            el.style.borderColor = 'hsl(var(--border))';
            el.style.color = 'hsl(var(--muted-foreground))';
          }}
        >
          <MessageSquare size={11} />
          Direct Message
        </button>
        <button
          onClick={() => { openModal('anchor-detail', anchorId); }}
          title="Inject context into this anchor's system prompt"
          style={{
            flex:         1,
            display:      'flex',
            alignItems:   'center',
            justifyContent: 'center',
            gap:          5,
            padding:      '6px 8px',
            background:   'hsl(var(--secondary))',
            border:       '1px solid hsl(var(--border))',
            borderRadius: '8px',
            cursor:       'pointer',
            fontSize:     11,
            fontWeight:   500,
            color:        'hsl(var(--muted-foreground))',
            transition:   'all 0.2s',
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget;
            el.style.borderColor = 'hsl(38,92%,55% / 0.6)';
            el.style.color = 'hsl(38,92%,60%)';
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget;
            el.style.borderColor = 'hsl(var(--border))';
            el.style.color = 'hsl(var(--muted-foreground))';
          }}
        >
          <FlaskConical size={11} />
          Inject Context
        </button>
      </div>
    </div>
  );
}
