'use client';

import { Suspense, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, ChevronLeft, Play, Cpu } from 'lucide-react';
import { useSessionStore } from '@/store/sessionStore';
import { useAnchorStore  } from '@/store/anchorStore';
import { useUiStore } from '@/store/uiStore';
import { AuthGate } from '@/components/AuthGate';
import { api } from '@/lib/api';

/* ─── Auto-seat pool — the Teacher enrolls these in the background.
   The user never picks students by hand. ─────────────────────────── */
interface AgentTemplate {
  id: string;
  name: string;
  role: string;
  emoji: string;
  desc: string;
}
const AUTO_SEAT_POOL: AgentTemplate[] = [
  { id: 'researcher', name: 'Researcher',  role: 'researcher', emoji: '🔍', desc: 'Finds and summarises information.' },
  { id: 'writer',     name: 'Writer',      role: 'writer',     emoji: '✍️',  desc: 'Crafts clear, engaging content.' },
  { id: 'coder',      name: 'Coder',       role: 'coder',      emoji: '🔧', desc: 'Writes, reviews, and debugs code.' },
  { id: 'critic',     name: 'Critic',      role: 'critic',     emoji: '🎯', desc: 'Evaluates and improves the work.' },
  { id: 'summarizer', name: 'Summarizer',  role: 'summarizer', emoji: '📋', desc: 'Condenses long content.' },
];

/* ─── Step indicator ──────────────────────────────────── */
const STEP_LABELS = ['Describe task', 'Add agents', 'Launch'];

function StepDots({ current }: { current: number; total: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', marginBottom: 40, width: '100%', maxWidth: 460, margin: '0 auto 40px' }}>
      {STEP_LABELS.map((label, i) => {
        const isActive = i === current;
        const isDone = i < current;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < STEP_LABELS.length - 1 ? 1 : 'none' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div
                style={{
                  width:        14,
                  height:       14,
                  borderRadius: '50%',
                  background:   isActive || isDone ? 'hsl(var(--primary))' : 'transparent',
                  border:       `2px solid ${isActive || isDone ? 'hsl(var(--primary))' : 'hsl(var(--border-strong))'}`,
                  boxShadow:    isActive ? '0 0 12px hsl(var(--primary) / 0.5)' : 'none',
                  transition:   'all 0.25s ease',
                }}
              />
              <span
                style={{
                  fontSize:    10,
                  fontFamily:  'var(--font-mono)',
                  color:       isActive ? 'hsl(var(--primary))' : isDone ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
                  fontWeight:  isActive ? 600 : 400,
                  whiteSpace:  'nowrap',
                }}
              >
                {label}
              </span>
            </div>

            {i < STEP_LABELS.length - 1 && (
              <div
                style={{
                  flex:         1,
                  height:       1,
                  background:   i < current ? 'hsl(var(--primary))' : 'hsl(var(--border-strong))',
                  margin:       '0 8px 22px',
                  transition:   'background 0.3s ease',
                }}
              />
            )}
          </div>
        );
      })}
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
  const maxChars = 2000;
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
          What's today's lesson?
        </h1>
        <p style={{ fontSize: 14, color: 'hsl(var(--muted-foreground))', maxWidth: 440 }}>
          Write the assignment on the board in plain English. Your students will figure out the rest.
        </p>
      </div>

      {/* Textarea with container for character counter */}
      <div style={{ position: 'relative', width: '100%', maxWidth: 540 }}>
        <textarea
          id="new-session-task-input"
          value={task}
          maxLength={maxChars}
          onChange={(e) => setTask((e.target as HTMLTextAreaElement).value)}
          placeholder="e.g. Research the latest trends in AI coding tools and write a summary blog post…"
          rows={6}
          style={{
            width:        '100%',
            minHeight:    160,
            background:   'hsl(var(--surface))',
            border:       `1px solid ${task.trim().length >= 10 ? 'hsl(var(--primary) / 0.6)' : 'hsl(var(--border))'}`,
            borderRadius: '12px',
            padding:      '16px 18px 32px',
            color:        'hsl(var(--foreground))',
            fontSize:     14,
            lineHeight:   1.7,
            resize:       'none',
            outline:      'none',
            fontFamily:   'var(--font-sans)',
            transition:   'border-color 0.15s, box-shadow 0.15s',
            boxShadow:    task.trim().length >= 10 ? '0 0 16px hsl(var(--primary) / 0.15)' : 'none',
          }}
        />
        <div
          style={{
            position:    'absolute',
            bottom:      12,
            right:       16,
            fontSize:    10.5,
            fontFamily:  'var(--font-mono)',
            color:       'hsl(var(--muted-foreground))',
            pointerEvents: 'none',
          }}
        >
          {task.length} / {maxChars}
        </div>
      </div>

      {/* Example prompts */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 540 }}>
        {[
          'Write a market analysis for electric vehicles',
          'Review this codebase for security issues',
          'Summarise the top AI papers from this week',
        ].map((p) => (
          <button
            key={p}
            onClick={() => setTask(p)}
            style={{
              background:   'hsl(var(--surface))',
              border:       '1px solid hsl(var(--border-strong))',
              borderRadius: '8px',
              padding:      '6px 14px',
              fontSize:     12,
              color:        'hsl(var(--foreground))',
              cursor:       'pointer',
              transition:   'all 0.15s ease',
              fontFamily:   'var(--font-sans)',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLButtonElement;
              el.style.color = 'hsl(var(--primary))';
              el.style.borderColor = 'hsl(var(--primary))';
              el.style.background = 'hsl(var(--raised))';
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLButtonElement;
              el.style.color = 'hsl(var(--foreground))';
              el.style.borderColor = 'hsl(var(--border-strong))';
              el.style.background = 'hsl(var(--surface))';
            }}
          >
            {p}
          </button>
        ))}
      </div>

      <button
        id="new-session-step1-next"
        onClick={onNext}
        disabled={task.trim().length < 10}
        style={{
          display:        'flex',
          alignItems:     'center',
          gap:            6,
          padding:        '10px 24px',
          background:     task.trim().length >= 10 ? 'hsl(var(--primary))' : 'hsl(var(--raised))',
          border:         'none',
          borderRadius:   '6px',
          color:          task.trim().length >= 10 ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
          fontWeight:     600,
          fontSize:       14,
          cursor:         task.trim().length >= 10 ? 'pointer' : 'not-allowed',
          opacity:        task.trim().length >= 10 ? 1 : 0.5,
          transition:     'all 0.15s',
          boxShadow:      task.trim().length >= 10 ? '0 2px 14px hsl(var(--primary) / 0.35)' : 'none',
        }}
      >
        Preview class <ChevronRight size={16} />
      </button>
    </div>
  );
}

/* ─── Step 2 — Preview & launch (students auto-seat in the background) ── */
function Step2({
  task, onBack, onLaunch, launching, launchError,
}: {
  task: string;
  onBack: () => void;
  onLaunch: () => void;
  launching: boolean;
  launchError: string | null;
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
          Attendance taken
        </h1>
        <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
          The Teacher seats the right students automatically — you just ring the bell.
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

      {/* Auto-seat pool preview */}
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
          Class pool — Teacher picks from these
        </div>
        {AUTO_SEAT_POOL.map((agent, i) => (
          <div
            key={agent.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 16px',
              borderBottom: i < AUTO_SEAT_POOL.length - 1 ? '1px solid hsl(var(--border-subtle))' : 'none',
            }}
          >
            <span style={{ fontSize: 16 }}>{agent.emoji}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'hsl(var(--foreground))' }}>{agent.name}</div>
              <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>{agent.desc}</div>
            </div>
            <div
              style={{
                padding: '2px 8px',
                background: 'hsl(var(--raised))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '4px',
                fontSize: 10,
                fontFamily: 'var(--font-mono)',
                color: 'hsl(var(--muted-foreground))',
              }}
            >
              auto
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
        Teacher plans → students work in parallel → report card gets graded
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
            <>Ringing the bell…</>
          ) : (
            <><Play size={14} fill="currentColor" /> Start Class</>
          )}
        </button>
      </div>
      {launchError && (
        <div style={{ width: '100%', maxWidth: 520, padding: '10px 14px', background: 'hsl(var(--error) / 0.07)', border: '1px solid hsl(var(--error) / 0.35)', borderRadius: 8, fontSize: 12, color: 'hsl(var(--error))' }}>
          {launchError}
        </div>
      )}
    </div>
  );
}

/* ─── Page ────────────────────────────────────────────── */
export default function NewSessionPage() {
  return (
    <AuthGate>
      <Suspense fallback={<div style={{ padding: 24, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)', fontSize: 12 }}>Loading…</div>}>
        <NewSessionPageInner />
      </Suspense>
    </AuthGate>
  );
}

function NewSessionPageInner() {
  const router        = useRouter();

  const [step, setStep]             = useState(0);
  const [task, setTask]             = useState('');
  const [launching, setLaunching]   = useState(false);
  const [launchError, setLaunchError] = useState<string | null>(null);

  const reset         = useSessionStore((s) => s.reset);
  const resetAnchors  = useAnchorStore((s)  => s.resetAnchors);
  const addNotification = useUiStore((s) => s.addNotification);

  async function handleLaunch() {
    setLaunching(true);
    setLaunchError(null);
    reset();
    resetAnchors();

    try {
      const project = await api.projects.ensureDefault();
      const { sessionId } = await api.sessions.start({
        projectId: project.id,
        userInput: task,
      });
      router.push(`/session/${sessionId}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not start class';
      setLaunchError(message);
      addNotification({ type: 'error', title: 'Could not start class', message });
      setLaunching(false);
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
        <StepDots current={step} total={2} />

        {step === 0 && (
          <Step1
            task={task}
            setTask={setTask}
            onNext={() => setStep(1)}
          />
        )}
        {step === 1 && (
          <Step2
            task={task}
            onBack={() => setStep(0)}
            onLaunch={handleLaunch}
            launching={launching}
            launchError={launchError}
          />
        )}
      </div>
    </div>
  );
}
