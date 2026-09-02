'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, ChevronRight, ChevronLeft, Play, Cpu } from 'lucide-react';
import { useSessionStore } from '@/store/sessionStore';
import { useAnchorStore  } from '@/store/anchorStore';

/* ─── Agent templates ─────────────────────────────────── */
const AGENT_TEMPLATES = [
  { id: 'researcher', name: 'Researcher',  role: 'researcher', emoji: '🔍', desc: 'Finds and summarises information from multiple sources.' },
  { id: 'writer',     name: 'Writer',      role: 'writer',     emoji: '✍️',  desc: 'Crafts clear, engaging written content.' },
  { id: 'coder',      name: 'Coder',       role: 'coder',      emoji: '🔧', desc: 'Writes, reviews, and debugs code.' },
  { id: 'critic',     name: 'Critic',      role: 'critic',     emoji: '🎯', desc: 'Evaluates and improves the work of other agents.' },
  { id: 'summarizer', name: 'Summarizer',  role: 'summarizer', emoji: '📋', desc: 'Condenses long content into key points.' },
];

/* ─── Step indicator ──────────────────────────────────── */
function StepDots({ current, total }: { current: number; total: number }) {
  return (
    <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 36 }}>
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          style={{
            width:        i <= current ? 24 : 8,
            height:       8,
            borderRadius: '100px',
            background:   i <= current
              ? 'hsl(var(--primary))'
              : 'hsl(var(--border-strong))',
            transition:   'all 0.3s ease',
          }}
        />
      ))}
    </div>
  );
}

/* ─── Step 1 — Task goal ─────────────────────────────── */
function Step1({
  task, setTask, onNext,
}: {
  task: string;
  setTask: (v: string) => void;
  onNext: () => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <h1
          style={{
            fontSize:      28,
            fontWeight:    800,
            fontFamily:    'var(--font-display)',
            color:         'hsl(var(--foreground))',
            letterSpacing: '-0.02em',
            marginBottom:  10,
          }}
        >
          What do you want done?
        </h1>
        <p style={{ fontSize: 14, color: 'hsl(var(--muted-foreground))', maxWidth: 440 }}>
          Describe your task in plain English. Your agents will figure out the rest.
        </p>
      </div>

      <textarea
        id="new-session-task-input"
        value={task}
        onChange={(e) => setTask((e.target as HTMLTextAreaElement).value)}
        placeholder="e.g. Research the latest trends in AI coding tools and write a summary blog post…"
        rows={6}
        style={{
          width:        '100%',
          maxWidth:     520,
          background:   'hsl(var(--surface))',
          border:       `1px solid ${task.trim().length >= 10 ? 'hsl(var(--primary) / 0.5)' : 'hsl(var(--border))'}`,
          borderRadius: '12px',
          padding:      '16px 18px',
          color:        'hsl(var(--foreground))',
          fontSize:     14,
          lineHeight:   1.7,
          resize:       'none',
          outline:      'none',
          fontFamily:   'var(--font-sans)',
          transition:   'border-color 0.15s',
        }}
      />

      {/* Example prompts */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 520 }}>
        {[
          'Write a market analysis for electric vehicles',
          'Review this codebase for security issues',
          'Summarise the top AI papers from this week',
        ].map((p) => (
          <button
            key={p}
            onClick={() => setTask(p)}
            style={{
              background:   'hsl(var(--raised))',
              border:       '1px solid hsl(var(--border))',
              borderRadius: '100px',
              padding:      '4px 12px',
              fontSize:     11,
              color:        'hsl(var(--muted-foreground))',
              cursor:       'pointer',
              transition:   'all 0.15s',
              fontFamily:   'var(--font-sans)',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'hsl(var(--foreground))'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'hsl(var(--primary) / 0.3)'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'hsl(var(--muted-foreground))'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'hsl(var(--border))'; }}
          >
            {p.length > 40 ? p.slice(0, 40) + '…' : p}
          </button>
        ))}
      </div>

      <button
        id="new-session-step1-next"
        onClick={onNext}
        disabled={task.trim().length < 10}
        style={{
          display:      'flex',
          alignItems:   'center',
          gap:          6,
          padding:      '12px 28px',
          background:   task.trim().length >= 10 ? 'hsl(var(--primary))' : 'hsl(var(--raised))',
          border:       'none',
          borderRadius: '10px',
          color:        task.trim().length >= 10 ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
          fontWeight:   700,
          fontSize:     14,
          cursor:       task.trim().length >= 10 ? 'pointer' : 'not-allowed',
          opacity:      task.trim().length >= 10 ? 1 : 0.5,
          transition:   'all 0.15s',
        }}
      >
        Choose agents <ChevronRight size={16} />
      </button>
    </div>
  );
}

/* ─── Step 2 — Select agents ─────────────────────────── */
function Step2({
  selected, toggleAgent, onBack, onNext,
}: {
  selected: Set<string>;
  toggleAgent: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <h1
          style={{
            fontSize:      26,
            fontWeight:    800,
            fontFamily:    'var(--font-display)',
            color:         'hsl(var(--foreground))',
            letterSpacing: '-0.02em',
            marginBottom:  8,
          }}
        >
          Add your AI agents
        </h1>
        <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
          Each agent specialises in one thing. You need at least two.
        </p>
      </div>

      <div
        style={{
          display:             'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap:                 10,
          width:               '100%',
          maxWidth:            560,
        }}
      >
        {AGENT_TEMPLATES.map((tpl) => {
          const isSelected = selected.has(tpl.id);
          return (
            <button
              key={tpl.id}
              id={`agent-template-${tpl.id}`}
              onClick={() => toggleAgent(tpl.id)}
              style={{
                display:       'flex',
                flexDirection: 'column',
                alignItems:    'flex-start',
                gap:           8,
                padding:       '14px',
                background:    isSelected ? 'hsl(var(--primary) / 0.1)' : 'hsl(var(--card))',
                border:        `1.5px solid ${isSelected ? 'hsl(var(--primary) / 0.5)' : 'hsl(var(--border))'}`,
                borderRadius:  '10px',
                cursor:        'pointer',
                textAlign:     'left',
                transition:    'all 0.15s',
                position:      'relative',
              }}
            >
              {isSelected && (
                <div
                  style={{
                    position:       'absolute',
                    top:            8,
                    right:          8,
                    width:          18,
                    height:         18,
                    borderRadius:   '50%',
                    background:     'hsl(var(--primary))',
                    display:        'flex',
                    alignItems:     'center',
                    justifyContent: 'center',
                  }}
                >
                  <Check size={11} color="hsl(var(--primary-foreground))" />
                </div>
              )}
              <span style={{ fontSize: 22 }}>{tpl.emoji}</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>
                  {tpl.name}
                </div>
                <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', marginTop: 2, lineHeight: 1.5 }}>
                  {tpl.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button
          onClick={onBack}
          style={{
            display:      'flex',
            alignItems:   'center',
            gap:          4,
            padding:      '10px 20px',
            background:   'hsl(var(--raised))',
            border:       '1px solid hsl(var(--border))',
            borderRadius: '10px',
            color:        'hsl(var(--muted-foreground))',
            fontWeight:   500,
            fontSize:     13,
            cursor:       'pointer',
          }}
        >
          <ChevronLeft size={15} /> Back
        </button>
        <button
          id="new-session-step2-next"
          onClick={onNext}
          disabled={selected.size < 2}
          style={{
            display:      'flex',
            alignItems:   'center',
            gap:          6,
            padding:      '10px 24px',
            background:   selected.size >= 2 ? 'hsl(var(--primary))' : 'hsl(var(--raised))',
            border:       'none',
            borderRadius: '10px',
            color:        selected.size >= 2 ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
            fontWeight:   700,
            fontSize:     13,
            cursor:       selected.size >= 2 ? 'pointer' : 'not-allowed',
            opacity:      selected.size >= 2 ? 1 : 0.5,
            transition:   'all 0.15s',
          }}
        >
          Preview plan <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

/* ─── Step 3 — Preview & launch ──────────────────────── */
function Step3({
  task, selectedAgents, onBack, onLaunch, launching,
}: {
  task: string;
  selectedAgents: typeof AGENT_TEMPLATES;
  onBack: () => void;
  onLaunch: () => void;
  launching: boolean;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <h1
          style={{
            fontSize:      26,
            fontWeight:    800,
            fontFamily:    'var(--font-display)',
            color:         'hsl(var(--foreground))',
            letterSpacing: '-0.02em',
            marginBottom:  8,
          }}
        >
          Ready to go
        </h1>
        <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
          Legend will orchestrate {selectedAgents.length} agents to complete your task.
        </p>
      </div>

      {/* Task preview */}
      <div
        style={{
          width:        '100%',
          maxWidth:     520,
          background:   'hsl(var(--card))',
          border:       '1px solid hsl(var(--border))',
          borderRadius: '10px',
          padding:      '14px 16px',
        }}
      >
        <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'hsl(var(--muted-foreground))', marginBottom: 6, letterSpacing: '0.07em', textTransform: 'uppercase' }}>
          Task
        </div>
        <p style={{ fontSize: 13, color: 'hsl(var(--foreground))', lineHeight: 1.6 }}>{task}</p>
      </div>

      {/* Agent plan preview */}
      <div
        style={{
          width:        '100%',
          maxWidth:     520,
          background:   'hsl(var(--card))',
          border:       '1px solid hsl(var(--border))',
          borderRadius: '10px',
          overflow:     'hidden',
        }}
      >
        <div
          style={{
            padding:      '10px 16px',
            borderBottom: '1px solid hsl(var(--border))',
            fontSize:     10,
            fontFamily:   'var(--font-mono)',
            color:        'hsl(var(--muted-foreground))',
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
          }}
        >
          Agents assigned
        </div>
        {selectedAgents.map((agent, i) => (
          <div
            key={agent.id}
            style={{
              display:      'flex',
              alignItems:   'center',
              gap:          10,
              padding:      '10px 16px',
              borderBottom: i < selectedAgents.length - 1 ? '1px solid hsl(var(--border-subtle))' : 'none',
            }}
          >
            <span style={{ fontSize: 16 }}>{agent.emoji}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'hsl(var(--foreground))' }}>{agent.name}</div>
              <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>{agent.desc}</div>
            </div>
            <div
              style={{
                padding:    '2px 8px',
                background: 'hsl(var(--raised))',
                border:     '1px solid hsl(var(--border))',
                borderRadius: '4px',
                fontSize:   10,
                fontFamily: 'var(--font-mono)',
                color:      'hsl(var(--muted-foreground))',
              }}
            >
              queued
            </div>
          </div>
        ))}
      </div>

      {/* Legend orchestration note */}
      <div
        style={{
          width:        '100%',
          maxWidth:     520,
          padding:      '10px 14px',
          background:   'hsl(var(--indigo) / 0.06)',
          border:       '1px solid hsl(var(--indigo) / 0.2)',
          borderRadius: '8px',
          display:      'flex',
          alignItems:   'center',
          gap:          8,
          fontSize:     12,
          color:        'hsl(var(--indigo))',
        }}
      >
        <Cpu size={13} />
        Legend will plan → agents will work in parallel → results are merged
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button
          onClick={onBack}
          style={{
            display:      'flex',
            alignItems:   'center',
            gap:          4,
            padding:      '11px 20px',
            background:   'hsl(var(--raised))',
            border:       '1px solid hsl(var(--border))',
            borderRadius: '10px',
            color:        'hsl(var(--muted-foreground))',
            fontWeight:   500,
            fontSize:     13,
            cursor:       'pointer',
          }}
        >
          <ChevronLeft size={14} /> Back
        </button>
        <button
          id="new-session-launch-btn"
          onClick={onLaunch}
          disabled={launching}
          style={{
            display:      'flex',
            alignItems:   'center',
            gap:          8,
            padding:      '11px 28px',
            background:   'hsl(var(--primary))',
            border:       'none',
            borderRadius: '10px',
            color:        'hsl(var(--primary-foreground))',
            fontWeight:   700,
            fontSize:     14,
            cursor:       launching ? 'not-allowed' : 'pointer',
            opacity:      launching ? 0.7 : 1,
            transition:   'all 0.15s',
          }}
        >
          {launching ? (
            <>Launching…</>
          ) : (
            <><Play size={14} fill="currentColor" /> Start Session</>
          )}
        </button>
      </div>
    </div>
  );
}

/* ─── Page ────────────────────────────────────────────── */
export default function NewSessionPage() {
  return (
    <Suspense fallback={<div style={{ padding: 24, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)', fontSize: 12 }}>Loading…</div>}>
      <NewSessionPageInner />
    </Suspense>
  );
}

function NewSessionPageInner() {
  const router        = useRouter();
  const searchParams  = useSearchParams();
  const projectId     = searchParams?.get('projectId') ?? 'default';

  const [step, setStep]             = useState(0);
  const [task, setTask]             = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set(['researcher', 'writer']));
  const [launching, setLaunching]   = useState(false);

  const reset         = useSessionStore((s) => s.reset);
  const resetAnchors  = useAnchorStore((s)  => s.resetAnchors);

  function toggleAgent(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else               next.add(id);
      return next;
    });
  }

  const selectedAgents = AGENT_TEMPLATES.filter((t) => selectedIds.has(t.id));

  async function handleLaunch() {
    setLaunching(true);
    reset();
    resetAnchors();

    try {
      const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
      const res = await fetch(`${BASE}/session/start`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          projectId,
          userInput: task,
          anchors:   selectedAgents.map((a) => ({ role: a.role, name: a.name })),
        }),
        credentials: 'include',
      });

      if (res.ok) {
        const { sessionId } = await res.json() as { sessionId: string };
        router.push(`/session/${sessionId}`);
      } else {
        // Fallback: navigate with a mock ID for UI demo
        router.push(`/session/demo-${Date.now()}`);
      }
    } catch {
      // Offline / demo mode — navigate anyway
      router.push(`/session/demo-${Date.now()}`);
    }
  }

  return (
    <div
      style={{
        minHeight:      '100%',
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        padding:        '40px 24px',
      }}
    >
      <div style={{ width: '100%', maxWidth: 580 }}>
        <StepDots current={step} total={3} />

        {step === 0 && (
          <Step1
            task={task}
            setTask={setTask}
            onNext={() => setStep(1)}
          />
        )}
        {step === 1 && (
          <Step2
            selected={selectedIds}
            toggleAgent={toggleAgent}
            onBack={() => setStep(0)}
            onNext={() => setStep(2)}
          />
        )}
        {step === 2 && (
          <Step3
            task={task}
            selectedAgents={selectedAgents}
            onBack={() => setStep(1)}
            onLaunch={handleLaunch}
            launching={launching}
          />
        )}
      </div>
    </div>
  );
}
