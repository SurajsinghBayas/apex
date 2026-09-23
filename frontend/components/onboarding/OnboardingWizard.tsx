'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useUserMode, type UserMode } from '@/hooks/useUserMode';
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

type Mode = UserMode;

const MODE_COPY: Record<Mode, { title: string; sub: string }> = {
  simple: {
    title: 'Just tell the teacher what is due',
    sub:   'The teacher handles planning, seating, and grading. You only see the report card.',
  },
  pro: {
    title: "Full teacher's lounge access",
    sub:   'Inspect the seating map, pass notes mid-class, and interview every student.',
  },
};

export function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep]         = useState(0);
  const [direction, setDirection] = useState(1);
  const { mode, setMode }         = useUserMode();
  const [teamName, setTeamName] = useState('');
  const [captainName, setCaptainName] = useState('Teacher');
  const [firstTask, setFirstTask] = useState('');

  const steps = ['Choose mode', 'Name your class', 'First lesson'];
  const canNext =
    step === 0 ? true
    : step === 1 ? teamName.trim().length >= 2
    : firstTask.trim().length >= 10;

  function goNext() { setDirection(1); setStep((s) => Math.min(s + 1, 2)); }
  function goBack() { setDirection(-1); setStep((s) => Math.max(s - 1, 0)); }

  function handleLaunch() {
    router.push('/session/new');
  }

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
              <StepMission
                teamName={teamName}
                captainName={captainName}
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
          onClick={step < 2 ? goNext : handleLaunch}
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
          {step < 2 ? (
            <>Continue <ChevronRight size={15} /></>
          ) : (
            <><Sparkles size={15} /> Start class</>
          )}
        </button>
      </div>

      <p style={{ marginTop: 16, fontSize: 12, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}>
        Step {step + 1} of 3 · {steps[step]}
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
          How tech-savvy are you?
        </h1>
        <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
          This tunes the whole classroom to you. Switch anytime in Settings.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
        {(['simple', 'pro'] as Mode[]).map((m) => {
          const active = mode === m;
          const Icon = m === 'pro' ? Terminal : MessageSquare;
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
                {m === 'pro' ? 'Pro — I’m tech-savvy' : 'Simple — just make it work'}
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

/* ── Step 1: class + teacher ───────────────────────────────── */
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
          Name your class
        </h1>
        <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
          {MODE_COPY[mode].title}
        </p>
      </div>

      <label style={{ display: 'block' }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: 6 }}>
          CLASS NAME
        </span>
        <input
          autoFocus
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          placeholder="e.g. Paper Sales, Rabies Awareness, Finer Things Club"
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


/* ── Step 3: first lesson ────────────────────────────────── */
function StepMission({
  teamName, captainName, task, setTask, mode,
}: {
  teamName: string;
  captainName: string;
  task: string;
  setTask: (v: string) => void;
  mode: Mode;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 30, fontWeight: 800, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: 8 }}>
          Give {captainName || 'Teacher'} the first assignment
        </h1>
        <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
          {teamName || 'Your class'} · students seat themselves · {mode === 'pro' ? 'honors' : 'homeroom'} mode
        </p>
      </div>

      <textarea
        autoFocus
        value={task}
        onChange={(e) => setTask(e.target.value)}
        placeholder={
          mode === 'pro'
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
