'use client';

import { useState, useRef, useEffect } from 'react';
import { useSessionStore } from '@/store/sessionStore';
import { useUiStore } from '@/store/uiStore';
import { useSessionStream } from '@/hooks/useSessionStream';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Crown, Play, Square, LayoutGrid, GitBranch } from 'lucide-react';

const STATUS_MESSAGES: Record<string, string> = {
  planning:              'Legend is planning the mission…',
  running:               'Anchors are executing…',
  merging:               'Legend is synthesizing results…',
  done:                  'Mission complete',
  awaiting_clarification: 'Legend needs one quick answer:',
  failed:                'Something went wrong — see details below',
  reconnecting:          'Reconnecting…',
};

export function LegendPanel() {
  const [inputPrompt, setInputPrompt] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const status      = useSessionStore((s) => s.status);
  const reset       = useSessionStore((s) => s.reset);
  const viewMode    = useUiStore((s) => s.viewMode);
  const setViewMode = useUiStore((s) => s.setViewMode);

  const { connect } = useSessionStream(null);

  const isRunning = ['planning', 'running', 'merging'].includes(status);
  const hasRun    = status !== 'idle';

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [inputPrompt]);

  function handleRun() {
    if (!inputPrompt.trim() || isRunning) return;
    reset();
    connect(inputPrompt.trim());
  }

  function handleStop() {
    window.location.reload();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleRun();
    }
  }

  const EXAMPLE_PROMPTS = [
    'Research our top 3 competitors and write a positioning brief',
    'Audit this codebase for security issues and propose fixes',
    'Draft a launch plan for a new AI feature',
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            className="animate-captain-glow"
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              background: 'hsl(var(--captain) / 0.12)',
              border: '1px solid hsl(var(--captain) / 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'hsl(var(--captain))',
              flexShrink: 0,
            }}
          >
            <Crown size={16} />
          </div>
          <div>
            <h2
              style={{
                fontSize: 14,
                fontWeight: 700,
                fontFamily: 'var(--font-display)',
                color: 'hsl(var(--foreground))',
                lineHeight: 1.1,
              }}
            >
              Legend
            </h2>
            <p style={{ fontSize: 10, color: 'hsl(var(--captain))', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Team Captain
            </p>
          </div>
        </div>

        {/* View toggle */}
        <div
          style={{
            display: 'flex',
            background: 'hsl(var(--surface))',
            border: '1px solid hsl(var(--border))',
            borderRadius: 8,
            padding: 3,
            gap: 2,
          }}
        >
          {[
            { mode: 'cards' as const, icon: LayoutGrid, label: 'Cards' },
            { mode: 'graph' as const, icon: GitBranch,  label: 'Graph' },
          ].map(({ mode, icon: Icon, label }) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              style={{
                background: viewMode === mode ? 'hsl(var(--raised))' : 'transparent',
                border: `1px solid ${viewMode === mode ? 'hsl(var(--border-strong))' : 'transparent'}`,
                borderRadius: 6,
                padding: '4px 10px',
                cursor: 'pointer',
                color: viewMode === mode ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 11,
                fontWeight: 500,
                transition: 'all 0.15s',
              }}
            >
              <Icon size={12} /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Status */}
      {status !== 'idle' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <StatusBadge
            status={
              status === 'planning'     ? 'planning'
              : status === 'running' || status === 'merging' ? 'running'
              : status === 'done'       ? 'done'
              : status === 'failed'     ? 'error'
              : status === 'reconnecting' ? 'reconnecting'
              : 'idle'
            }
          />
          <span style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
            {STATUS_MESSAGES[status] ?? ''}
          </span>
        </div>
      )}

      {/* Input */}
      <div style={{ position: 'relative' }}>
        <textarea
          ref={textareaRef}
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            hasRun
              ? 'Give Legend a follow-up or a new mission…'
              : 'Tell the captain what needs to get done…'
          }
          disabled={isRunning}
          rows={3}
          style={{
            width: '100%',
            background: 'hsl(var(--surface))',
            border: `1px solid ${inputPrompt && !isRunning ? 'hsl(var(--captain) / 0.5)' : 'hsl(var(--border))'}`,
            borderRadius: 10,
            padding: '12px 14px',
            paddingBottom: 44,
            color: 'hsl(var(--foreground))',
            fontSize: 13,
            lineHeight: 1.6,
            resize: 'none',
            outline: 'none',
            fontFamily: 'var(--font-sans)',
            transition: 'border-color 0.15s',
            minHeight: 84,
            opacity: isRunning ? 0.65 : 1,
          }}
        />

        <span
          style={{
            position: 'absolute',
            left: 14,
            bottom: 12,
            fontSize: 10,
            color: 'hsl(var(--muted-foreground))',
            fontFamily: 'var(--font-mono)',
            opacity: inputPrompt ? 1 : 0,
            transition: 'opacity 0.15s',
          }}
        >
          Ctrl+Enter to run
        </span>

        <button
          onClick={isRunning ? handleStop : handleRun}
          disabled={!isRunning && !inputPrompt.trim()}
          style={{
            position: 'absolute',
            right: 10,
            bottom: 10,
            background: isRunning
              ? 'hsl(var(--error))'
              : inputPrompt.trim()
                ? 'hsl(var(--primary))'
                : 'hsl(var(--raised))',
            border: 'none',
            borderRadius: 7,
            padding: '7px 14px',
            cursor: (!isRunning && !inputPrompt.trim()) ? 'not-allowed' : 'pointer',
            color: isRunning ? 'white' : inputPrompt.trim() ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
            fontWeight: 700,
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            transition: 'all 0.15s',
            opacity: (!isRunning && !inputPrompt.trim()) ? 0.4 : 1,
          }}
        >
          {isRunning
            ? <><Square size={12} /> Stop</>
            : <><Play size={12} fill="currentColor" /> Run</>}
        </button>
      </div>

      {/* Examples */}
      {status === 'idle' && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', alignSelf: 'center' }}>
            Try:
          </span>
          {EXAMPLE_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => setInputPrompt(p)}
              style={{
                background: 'hsl(var(--surface))',
                border: '1px solid hsl(var(--border))',
                borderRadius: 100,
                padding: '3px 10px',
                fontSize: 11,
                color: 'hsl(var(--muted-foreground))',
                cursor: 'pointer',
                transition: 'all 0.15s',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget).style.color = 'hsl(var(--foreground))';
                (e.currentTarget).style.borderColor = 'hsl(var(--captain) / 0.4)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget).style.color = 'hsl(var(--muted-foreground))';
                (e.currentTarget).style.borderColor = 'hsl(var(--border))';
              }}
            >
              {p.length > 38 ? p.slice(0, 38) + '…' : p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
