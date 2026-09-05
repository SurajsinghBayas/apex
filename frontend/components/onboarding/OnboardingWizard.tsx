'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  Crown,
  Users,
  Terminal,
  MessageSquare,
  Check,
  ChevronRight,
  ChevronLeft,
  Sparkles,
} from 'lucide-react';

type Mode = 'non-technical' | 'technical';

interface AnchorPick {
  id: string;
  name: string;
  role: string;
  desc: string;
  kind: 'technical' | 'non-technical' | 'both';
}

const ANCHOR_LIBRARY: AnchorPick[] = [
  { id: 'researcher', name: 'Researcher',  role: 'researcher',  kind: 'both',          desc: 'Finds and summarizes information from multiple sources.' },
  { id: 'writer',     name: 'Writer',      role: 'writer',      kind: 'non-technical', desc: 'Crafts clear, engaging written content.' },
  { id: 'analyst',    name: 'Analyst',     role: 'analyst',     kind: 'non-technical', desc: 'Turns data and research into insights and reports.' },
  { id: 'marketer',   name: 'Marketer',    role: 'marketer',    kind: 'non-technical', desc: 'Positioning, messaging, and go-to-market copy.' },
  { id: 'coder',      name: 'Coder',       role: 'coder',       kind: 'technical',     desc: 'Writes, reviews, and debugs code.' },
  { id: 'reviewer',   name: 'Reviewer',    role: 'critic',      kind: 'technical',     desc: 'Reviews architecture, security, and code quality.' },
  { id: 'devops',     name: 'DevOps',      role: 'devops',      kind: 'technical',     desc: 'CI/CD, infra, and deployment guidance.' },
  { id: 'critic',     name: 'Critic',      role: 'critic',      kind: 'both',          desc: 'Challenges assumptions and improves the final output.' },
];

const MODE_COPY: Record<Mode, { title: string; sub: string }> = {
  'non-technical': {
    title: 'Just tell the captain what you need',
    sub:   'Legend handles planning, delegation, and synthesis. You only see the result.',
  },
  technical: {
    title: 'Full control room access',
    sub:   'Inspect the task graph, inject context mid-run, and tune every anchor.',
  },
};

export function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep]         = useState(0);
  const [direction, setDirection] = useState(1);
  const [mode, setMode]         = useState<Mode>('non-technical');
  const [teamName, setTeamName] = useState('');
  const [captainName, setCaptainName] = useState('Legend');
  const [selected, setSelected] = useState<string[]>(['researcher', 'writer']);
  const [firstTask, setFirstTask] = useState('');

  const steps = ['Choose mode', 'Name your team', 'Pick anchors', 'First mission'];
  const canNext =
    step === 0 ? true
    : step === 1 ? teamName.trim().length >= 2
    : step === 2 ? selected.length >= 2
    : firstTask.trim().length >= 10;

  function goNext() { setDirection(1); setStep((s) => Math.min(s + 1, 3)); }
  function goBack() { setDirection(-1); setStep((s) => Math.max(s - 1, 0)); }

  function toggleAnchor(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));
  }

  function handleLaunch() {
    router.push('/session/new');
  }

  const visibleAnchors = ANCHOR_LIBRARY.filter(
    (a) => a.kind === 'both' || a.kind === mode,
  );

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'hsl(var(--background))',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 24px',
      }}
    >
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36 }}>
        <Crown size={20} color="hsl(var(--captain))" />
        <span style={{ fontSize: 18, fontWeight: 800, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
          Apex
        </span>
      </div>

      {/* Step dots */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 40 }}>
        {steps.map((_, i) => (
          <div
            key={i}
            style={{
              width: i <= step ? 26 : 8,
              height: 8,
              borderRadius: 100,
              background: i <= step ? 'hsl(var(--primary))' : 'hsl(var(--border))',
              transition: 'all 0.3s ease',
            }}
          />
        ))}
      </div>

      {/* Card */}
      <div style={{ width: '100%', maxWidth: 620, position: 'relative', overflow: 'hidden' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -40 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
          >
            {step === 0 && <StepMode mode={mode} setMode={setMode} />}
            {step === 1 && (
              <StepTeam
                teamName={teamName}
                setTeamName={setTeamName}
                captainName={captainName}
                setCaptainName={setCaptainName}
                mode={mode}
              />
            )}
            {step === 2 && (
              <StepAnchors
                anchors={visibleAnchors}
                selected={selected}
                onToggle={toggleAnchor}
                mode={mode}
              />
            )}
            {step === 3 && (
              <StepMission
                teamName={teamName}
                captainName={captainName}
                count={selected.length}
                task={firstTask}
                setTask={setFirstTask}
                mode={mode}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Nav */}
      <div style={{ display: 'flex', gap: 12, marginTop: 36, width: '100%', maxWidth: 620 }}>
        {step > 0 && (
          <button
            onClick={goBack}
            style={{
              padding: '12px 22px',
              background: 'transparent',
              border: '1px solid hsl(var(--border))',
              borderRadius: 10,
              color: 'hsl(var(--muted-foreground))',
              fontWeight: 600,
              fontSize: 13,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <ChevronLeft size={15} /> Back
          </button>
        )}
        <button
          onClick={step < 3 ? goNext : handleLaunch}
          disabled={!canNext}
          style={{
            flex: 1,
            padding: '13px 24px',
            background: canNext ? 'hsl(var(--primary))' : 'hsl(var(--raised))',
            border: 'none',
            borderRadius: 10,
            color: canNext ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
            fontWeight: 700,
            fontSize: 14,
            cursor: canNext ? 'pointer' : 'not-allowed',
            opacity: canNext ? 1 : 0.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            transition: 'all 0.15s',
          }}
        >
          {step < 3 ? (
            <>Continue <ChevronRight size={15} /></>
          ) : (
            <><Sparkles size={15} /> Launch mission</>
          )}
        </button>
      </div>

      <p style={{ marginTop: 16, fontSize: 12, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}>
        Step {step + 1} of 4 · {steps[step]}
      </p>
    </div>
  );
}

/* ── Step 0: mode ─────────────────────────────────────────── */
function StepMode({ mode, setMode }: { mode: Mode; setMode: (m: Mode) => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 30, fontWeight: 800, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: 8 }}>
          How do you want to work?
        </h1>
        <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
          Pick a mode. You can switch later.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
        {(['non-technical', 'technical'] as Mode[]).map((m) => {
          const active = mode === m;
          const Icon = m === 'technical' ? Terminal : MessageSquare;
          return (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                textAlign: 'left',
                background: active ? 'hsl(var(--captain) / 0.07)' : 'hsl(var(--card))',
                border: `1.5px solid ${active ? 'hsl(var(--captain) / 0.5)' : 'hsl(var(--border))'}`,
                borderRadius: 14,
                padding: '20px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                transition: 'all 0.15s',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: active ? 'hsl(var(--captain) / 0.15)' : 'hsl(var(--raised))',
                    border: `1px solid ${active ? 'hsl(var(--captain) / 0.4)' : 'hsl(var(--border))'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: active ? 'hsl(var(--captain))' : 'hsl(var(--muted-foreground))',
                  }}
                >
                  <Icon size={17} />
                </div>
                {active && (
                  <div
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      background: 'hsl(var(--captain))',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Check size={11} color="hsl(var(--primary-foreground))" strokeWidth={3} />
                  </div>
                )}
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, fontFamily: 'var(--font-display)', textTransform: 'capitalize' }}>
                {m.replace('-', ' ')}
              </div>
              <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', lineHeight: 1.6 }}>
                {MODE_COPY[m].sub}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ── Step 1: team + captain ───────────────────────────────── */
function StepTeam({
  teamName, setTeamName, captainName, setCaptainName, mode,
}: {
  teamName: string;
  setTeamName: (v: string) => void;
  captainName: string;
  setCaptainName: (v: string) => void;
  mode: Mode;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 30, fontWeight: 800, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: 8 }}>
          Name your team
        </h1>
        <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
          {MODE_COPY[mode].title}
        </p>
      </div>

      <label style={{ display: 'block' }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: 6 }}>
          TEAM NAME
        </span>
        <input
          autoFocus
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          placeholder="e.g. Content Lab, Launch Squad, Research Cell"
          style={inputStyle}
        />
      </label>

      <label style={{ display: 'block' }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: 6 }}>
          CAPTAIN NAME
        </span>
        <div style={{ position: 'relative' }}>
          <Crown
            size={15}
            color="hsl(var(--captain))"
            style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            value={captainName}
            onChange={(e) => setCaptainName(e.target.value)}
            placeholder="Legend"
            style={{ ...inputStyle, paddingLeft: 38 }}
          />
        </div>
        <p style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', marginTop: 6 }}>
          This is the orchestrator you talk to. It decides which anchors to call.
        </p>
      </label>
    </div>
  );
}

/* ── Step 2: anchors ──────────────────────────────────────── */
function StepAnchors({
  anchors, selected, onToggle, mode,
}: {
  anchors: AnchorPick[];
  selected: string[];
  onToggle: (id: string) => void;
  mode: Mode;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 30, fontWeight: 800, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: 8 }}>
          Pick your anchors
        </h1>
        <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
          {mode === 'technical'
            ? 'Technical specialists the captain can call on.'
            : 'Friendly specialists — no config needed.'}{' '}
          Choose at least two.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
        {anchors.map((a) => {
          const active = selected.includes(a.id);
          return (
            <button
              key={a.id}
              onClick={() => onToggle(a.id)}
              style={{
                textAlign: 'left',
                background: active ? 'hsl(var(--member) / 0.08)' : 'hsl(var(--card))',
                border: `1.5px solid ${active ? 'hsl(var(--member) / 0.5)' : 'hsl(var(--border))'}`,
                borderRadius: 12,
                padding: '14px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                transition: 'all 0.15s',
                position: 'relative',
              }}
            >
              {active && (
                <div
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    background: 'hsl(var(--member))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Check size={10} color="hsl(var(--background))" strokeWidth={3} />
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Users size={14} color={active ? 'hsl(var(--member))' : 'hsl(var(--muted-foreground))'} />
                <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)' }}>{a.name}</span>
              </div>
              <p style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', lineHeight: 1.5 }}>{a.desc}</p>
              <span
                style={{
                  alignSelf: 'flex-start',
                  fontSize: 9,
                  fontFamily: 'var(--font-mono)',
                  padding: '2px 7px',
                  borderRadius: 100,
                  background: a.kind === 'technical' ? 'hsl(var(--indigo) / 0.12)' : 'hsl(var(--teal) / 0.12)',
                  color: a.kind === 'technical' ? 'hsl(var(--indigo))' : 'hsl(var(--teal))',
                  border: `1px solid ${a.kind === 'technical' ? 'hsl(var(--indigo) / 0.3)' : 'hsl(var(--teal) / 0.3)'}`,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {a.kind === 'both' ? 'general' : a.kind}
              </span>
            </button>
          );
        })}
      </div>

      <p style={{ fontSize: 12, color: 'hsl(var(--member))', textAlign: 'center' }}>
        {selected.length} anchor{selected.length !== 1 ? 's' : ''} selected
        {selected.length < 2 && ' · pick one more'}
      </p>
    </div>
  );
}

/* ── Step 3: first mission ────────────────────────────────── */
function StepMission({
  teamName, captainName, count, task, setTask, mode,
}: {
  teamName: string;
  captainName: string;
  count: number;
  task: string;
  setTask: (v: string) => void;
  mode: Mode;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 30, fontWeight: 800, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: 8 }}>
          Give {captainName || 'Legend'} its first mission
        </h1>
        <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
          {teamName || 'Your team'} · {count} anchors · {mode === 'technical' ? 'control room' : 'simple'} mode
        </p>
      </div>

      <textarea
        autoFocus
        value={task}
        onChange={(e) => setTask(e.target.value)}
        placeholder={
          mode === 'technical'
            ? 'e.g. Audit our auth flow for security issues and propose fixes…'
            : 'e.g. Research our top 3 competitors and write a short positioning brief…'
        }
        rows={5}
        style={{
          width: '100%',
          background: 'hsl(var(--surface))',
          border: `1px solid ${task.trim().length >= 10 ? 'hsl(var(--captain) / 0.5)' : 'hsl(var(--border))'}`,
          borderRadius: 12,
          padding: '16px 18px',
          color: 'hsl(var(--foreground))',
          fontSize: 14,
          lineHeight: 1.7,
          resize: 'none',
          outline: 'none',
          fontFamily: 'var(--font-sans)',
          transition: 'border-color 0.15s',
        }}
      />

      <div
        style={{
          background: 'hsl(var(--card))',
          border: '1px solid hsl(var(--border-subtle))',
          borderRadius: 12,
          padding: '14px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        {[
          `${captainName || 'Legend'} will plan the work`,
          'Anchors run in parallel and hand off results',
          'You get one merged answer',
        ].map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: 'hsl(var(--captain))',
                color: 'hsl(var(--primary-foreground))',
                fontSize: 10,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {i + 1}
            </div>
            {s}
          </div>
        ))}
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '13px 16px',
  background: 'hsl(var(--surface))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 10,
  color: 'hsl(var(--foreground))',
  fontSize: 14,
  outline: 'none',
  fontFamily: 'var(--font-sans)',
};
