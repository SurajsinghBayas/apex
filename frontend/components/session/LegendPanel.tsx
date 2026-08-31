'use client';

import { useState, useRef, useEffect } from 'react';
import { useSessionStore } from '@/store/sessionStore';
import { useUiStore } from '@/store/uiStore';
import { useSessionStream } from '@/hooks/useSessionStream';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Play, Square, Layers, GitBranch, LayoutGrid, Zap } from 'lucide-react';

// Issue #16 §4.2 — LegendPanel: prompt input + run/stop + view toggle
export function LegendPanel() {
  const [inputPrompt, setInputPrompt] = useState('');
  const [activePrompt, setActivePrompt] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const status    = useSessionStore((s) => s.status);
  const reset     = useSessionStore((s) => s.reset);
  const viewMode  = useUiStore((s) => s.viewMode);
  const setViewMode = useUiStore((s) => s.setViewMode);

  // Connect SSE stream
  const { connect } = useSessionStream(null);

  const isRunning = ['planning', 'running', 'merging'].includes(status);
  const isDone    = status === 'done';

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [inputPrompt]);

  function handleRun() {
    if (!inputPrompt.trim() || isRunning) return;
    reset();
    setActivePrompt(inputPrompt.trim());
    connect(inputPrompt.trim());
  }

  function handleStop() {
    window.location.reload(); // Simple stop for V1 — reset everything
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleRun();
    }
  }

  const EXAMPLE_PROMPTS = [
    'Analyze the future of AI agents in enterprise software',
    'Write a comprehensive guide to building scalable APIs',
    'Research the pros and cons of remote work culture',
  ];

  return (
    <div
      style={{
        background:   'hsl(var(--card))',
        border:       '1px solid hsl(var(--border))',
        borderRadius: '16px',
        padding:      '20px',
        display:      'flex',
        flexDirection: 'column',
        gap:          16,
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              background:   'hsl(261 80% 60% / 0.15)',
              border:       '1px solid hsl(261 80% 60% / 0.3)',
              borderRadius: '10px',
              padding:      '8px',
              display:      'flex',
            }}
          >
            <Zap size={18} color="hsl(261,80%,70%)" />
          </div>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: 'white' }}>Legend Engine</h2>
            <p style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>Orchestrates your AI agent fleet</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Status */}
          {status !== 'idle' && (
            <StatusBadge
              status={
                status === 'planning'     ? 'planning'
                : status === 'running' || status === 'merging' ? 'running'
                : status === 'done'    ? 'done'
                : status === 'failed'  ? 'error'
                : status === 'reconnecting' ? 'reconnecting'
                : 'idle'
              }
            />
          )}

          {/* View toggle (Issue #15 §1.8) */}
          <div
            style={{
              display:      'flex',
              background:   'hsl(var(--secondary))',
              border:       '1px solid hsl(var(--border))',
              borderRadius: '10px',
              padding:      '3px',
              gap:          2,
            }}
          >
            <button
              onClick={() => setViewMode('cards')}
              title="Card View"
              style={{
                background:   viewMode === 'cards' ? 'hsl(261 80% 55%)' : 'transparent',
                border:       'none',
                borderRadius: '7px',
                padding:      '5px 10px',
                cursor:       'pointer',
                color:        viewMode === 'cards' ? 'white' : 'hsl(var(--muted-foreground))',
                display:      'flex',
                alignItems:   'center',
                gap:          4,
                fontSize:     12,
                fontWeight:   500,
                transition:   'all 0.2s',
              }}
            >
              <LayoutGrid size={13} /> Cards
            </button>
            <button
              onClick={() => setViewMode('graph')}
              title="Graph View"
              style={{
                background:   viewMode === 'graph' ? 'hsl(261 80% 55%)' : 'transparent',
                border:       'none',
                borderRadius: '7px',
                padding:      '5px 10px',
                cursor:       'pointer',
                color:        viewMode === 'graph' ? 'white' : 'hsl(var(--muted-foreground))',
                display:      'flex',
                alignItems:   'center',
                gap:          4,
                fontSize:     12,
                fontWeight:   500,
                transition:   'all 0.2s',
              }}
            >
              <GitBranch size={13} /> Graph
            </button>
          </div>
        </div>
      </div>

      {/* Prompt input */}
      <div style={{ position: 'relative' }}>
        <textarea
          ref={textareaRef}
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your task for the Legend to decompose… (Ctrl+Enter to run)"
          disabled={isRunning}
          rows={2}
          style={{
            width:        '100%',
            background:   'hsl(var(--background))',
            border:       `1.5px solid ${inputPrompt && !isRunning ? 'hsl(261 80% 50%)' : 'hsl(var(--border))'}`,
            borderRadius: '12px',
            padding:      '14px 16px',
            paddingRight: '120px',
            color:        'white',
            fontSize:     14,
            lineHeight:   1.6,
            resize:       'none',
            outline:      'none',
            fontFamily:   'var(--font-sans)',
            transition:   'border-color 0.2s',
            minHeight:    '52px',
            opacity:      isRunning ? 0.7 : 1,
          }}
        />

        {/* Run / Stop button */}
        <button
          onClick={isRunning ? handleStop : handleRun}
          disabled={!isRunning && !inputPrompt.trim()}
          style={{
            position:     'absolute',
            right:        10,
            bottom:       10,
            background:   isRunning
              ? 'hsl(var(--destructive))'
              : inputPrompt.trim()
                ? 'linear-gradient(135deg, hsl(261 80% 55%), hsl(280 70% 60%))'
                : 'hsl(var(--secondary))',
            border:       'none',
            borderRadius: '9px',
            padding:      '8px 16px',
            cursor:       (!isRunning && !inputPrompt.trim()) ? 'not-allowed' : 'pointer',
            color:        'white',
            fontWeight:   600,
            fontSize:     13,
            display:      'flex',
            alignItems:   'center',
            gap:          6,
            transition:   'all 0.2s',
            boxShadow:    inputPrompt.trim() && !isRunning ? '0 4px 12px hsl(261 80% 55% / 0.4)' : 'none',
            opacity:      (!isRunning && !inputPrompt.trim()) ? 0.5 : 1,
          }}
        >
          {isRunning ? (
            <><Square size={13} /> Stop</>
          ) : (
            <><Play size={13} fill="white" /> Run</>
          )}
        </button>
      </div>

      {/* Example prompts (shown when idle) */}
      {status === 'idle' && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', alignSelf: 'center' }}>
            Try:
          </span>
          {EXAMPLE_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => setInputPrompt(p)}
              style={{
                background:   'hsl(var(--secondary))',
                border:       '1px solid hsl(var(--border))',
                borderRadius: '20px',
                padding:      '4px 12px',
                fontSize:     11,
                color:        'hsl(var(--muted-foreground))',
                cursor:       'pointer',
                transition:   'all 0.2s',
                whiteSpace:   'nowrap',
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLButtonElement).style.color = 'white';
                (e.target as HTMLButtonElement).style.borderColor = 'hsl(261 80% 55%)';
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLButtonElement).style.color = 'hsl(var(--muted-foreground))';
                (e.target as HTMLButtonElement).style.borderColor = 'hsl(var(--border))';
              }}
            >
              {p.length > 40 ? p.slice(0, 40) + '…' : p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
