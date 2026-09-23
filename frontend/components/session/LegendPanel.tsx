'use client';

import { useState, useRef, useEffect } from 'react';
import { useSessionStore } from '@/store/sessionStore';
import { useUiStore } from '@/store/uiStore';
import { useStartClass } from '@/hooks/useSessionStream';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Crown, Play, Square, LayoutGrid, GitBranch, Bell } from 'lucide-react';

const STATUS_MESSAGES: Record<string, string> = {
  planning: 'Writing the lesson plan on the board…',
  running: 'Students are doing their homework…',
  merging: 'Grading papers…',
  done: 'Class dismissed — report card ready',
  awaiting_clarification: 'Teacher has one quick question:',
  failed: 'Someone threw a paper plane — see details below',
  reconnecting: 'Taking attendance again…',
};

export function LegendPanel() {
  const [inputPrompt, setInputPrompt] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const status      = useSessionStore((s) => s.status);
  const viewMode    = useUiStore((s) => s.viewMode);
  const setViewMode = useUiStore((s) => s.setViewMode);

  const startClass = useStartClass();

  const isRunning = ['planning', 'running', 'merging'].includes(status);
  const hasRun = status !== 'idle';

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [inputPrompt]);

  const [starting, setStarting] = useState(false);

  function handleRun() {
    if (!inputPrompt.trim() || isRunning || starting) return;
    setStarting(true);
    startClass(inputPrompt.trim())
      .then(() => setInputPrompt(''))
      .catch(() => undefined)
      .finally(() => setStarting(false));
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
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              background: 'hsl(var(--chalkboard))',
              border: '2px solid hsl(var(--chalkboard-edge))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'hsl(var(--chalk))',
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
              Teacher
            </h2>
            <p style={{ fontSize: 10, color: 'hsl(var(--captain))', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Legend · homeroom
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
            { mode: 'cards' as const, icon: LayoutGrid, label: 'Desks' },
            { mode: 'graph' as const, icon: GitBranch, label: 'Map' },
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
              status === 'planning' ? 'planning'
                : status === 'running' || status === 'merging' ? 'running'
                  : status === 'done' ? 'done'
                    : status === 'failed' ? 'error'
                      : status === 'reconnecting' ? 'reconnecting'
                        : 'idle'
            }
          />
          <span style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
            {STATUS_MESSAGES[status] ?? ''}
          </span>
        </div>
      )}

      {/* Chalkboard input */}
      <div className="chalkboard" style={{ position: 'relative', padding: '14px 14px 12px' }}>
        <div
          className="font-hand"
          style={{ fontSize: 20, color: 'hsl(var(--chalk-dim))', marginBottom: 6, lineHeight: 1 }}
        >
          Today&apos;s lesson…
        </div>
        <textarea
          ref={textareaRef}
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            hasRun
              ? 'Extra credit? Give the class a follow-up…'
              : 'Write the assignment on the board…'
          }
          disabled={isRunning || starting}
          rows={3}
          className="font-hand"
          style={{
            width: '100%',
            background: 'transparent',
            border: 'none',
            color: 'hsl(var(--chalk))',
            fontSize: 21,
            lineHeight: 1.5,
            resize: 'none',
            outline: 'none',
            minHeight: 72,
            opacity: isRunning ? 0.65 : 1,
          }}
        />
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 4,
          }}
        >
          <span
            style={{
              fontSize: 10,
              color: 'hsl(var(--chalk-dim))',
              fontFamily: 'var(--font-mono)',
              opacity: inputPrompt ? 1 : 0,
              transition: 'opacity 0.15s',
            }}
          >
            Ctrl+Enter to ring the bell
          </span>

          <button
            onClick={isRunning ? handleStop : handleRun}
            disabled={!isRunning && !inputPrompt.trim()}
            style={{
              background: isRunning
                ? 'hsl(var(--error))'
                : inputPrompt.trim()
                  ? 'hsl(var(--star))'
                  : 'hsl(0 0% 100% / 0.12)',
              border: 'none',
              borderRadius: 7,
              padding: '7px 14px',
              cursor: (!isRunning && !inputPrompt.trim()) ? 'not-allowed' : 'pointer',
              color: isRunning || inputPrompt.trim() ? 'hsl(24 35% 16%)' : 'hsl(var(--chalk-dim))',
              fontWeight: 700,
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              transition: 'all 0.15s',
              opacity: (!isRunning && !inputPrompt.trim()) ? 0.6 : 1,
            }}
          >
            {isRunning
              ? <><Square size={12} /> Recess!</>
              : <><Bell size={12} /> Ring the bell</>}
          </button>
        </div>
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
                (e.currentTarget).style.borderColor = 'hsl(var(--primary) / 0.5)';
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
