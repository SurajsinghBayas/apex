'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';

// Anchor template definitions — frontend.md §4.1 Step 2
const ANCHOR_TEMPLATES = [
  { id: 'researcher', emoji: '🔍', name: 'Researcher',  role: 'Finds and summarizes information from multiple sources' },
  { id: 'writer',     emoji: '✍️', name: 'Writer',      role: 'Crafts clear, engaging written content' },
  { id: 'coder',      emoji: '🔧', name: 'Coder',       role: 'Writes and reviews code solutions' },
  { id: 'critic',     emoji: '🎯', name: 'Critic',      role: 'Reviews work and identifies improvements' },
  { id: 'summarizer', emoji: '📋', name: 'Summarizer',  role: 'Condenses information into key takeaways' },
];

// OnboardingWizard — frontend.md §4.1
// 3-step full-screen wizard, no sidebar, amber dots, framer-motion slide transitions
export function OnboardingWizard() {
  const router     = useRouter();
  const [step,      setStep]      = useState(0);           // 0, 1, 2
  const [direction, setDirection] = useState(1);           // +1 = forward, -1 = back
  const [projectName, setProjectName] = useState('');
  const [description,  setDescription]  = useState('');
  const [selectedAnchors, setSelectedAnchors] = useState<string[]>([]);
  const [taskInput, setTaskInput] = useState('');

  function goNext() {
    setDirection(1);
    setStep((s) => Math.min(s + 1, 2));
  }

  function goBack() {
    setDirection(-1);
    setStep((s) => Math.max(s - 1, 0));
  }

  function toggleAnchor(id: string) {
    setSelectedAnchors((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  }

  function handleFinish() {
    // Fire the session and navigate to workspace
    router.push('/dashboard');
  }

  const canProceedStep0 = projectName.trim().length >= 3;
  const canProceedStep1 = selectedAnchors.length >= 2;

  const steps = [
    { label: 'Name your project' },
    { label: 'Add your agents' },
    { label: 'Run a quick test' },
  ];

  return (
    <div
      style={{
        minHeight:      '100vh',
        background:     'hsl(var(--background))',
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        padding:        '40px 24px',
      }}
    >
      {/* Step dots — frontend.md §4.1 */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 48 }}>
        {steps.map((s, i) => (
          <div
            key={i}
            style={{
              width:        i <= step ? 24 : 8,
              height:       8,
              borderRadius: '100px',
              background:   i <= step
                ? 'hsl(var(--primary))'
                : 'hsl(var(--border))',
              transition:   'all 0.3s ease',
            }}
          />
        ))}
      </div>

      {/* Step content — slides left/right */}
      <div style={{ width: '100%', maxWidth: 560, position: 'relative', overflow: 'hidden' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -40 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
          >
            {step === 0 && (
              <Step1
                projectName={projectName}
                setProjectName={setProjectName}
                description={description}
                setDescription={setDescription}
              />
            )}
            {step === 1 && (
              <Step2
                selectedAnchors={selectedAnchors}
                onToggle={toggleAnchor}
              />
            )}
            {step === 2 && (
              <Step3
                projectName={projectName}
                taskInput={taskInput}
                setTaskInput={setTaskInput}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div
        style={{
          display:   'flex',
          gap:       12,
          marginTop: 40,
          width:     '100%',
          maxWidth:  560,
        }}
      >
        {step > 0 && (
          <button
            onClick={goBack}
            style={{
              padding:      '12px 24px',
              background:   'transparent',
              border:       '1px solid hsl(var(--border))',
              borderRadius: '8px',
              color:        'hsl(var(--muted-foreground))',
              fontWeight:   500,
              fontSize:     14,
              cursor:       'pointer',
              transition:   'all 0.15s',
            }}
          >
            Back
          </button>
        )}

        {step < 2 ? (
          <button
            onClick={goNext}
            disabled={step === 0 ? !canProceedStep0 : !canProceedStep1}
            style={{
              flex:         1,
              padding:      '12px 24px',
              background:   'hsl(var(--primary))',
              border:       'none',
              borderRadius: '8px',
              color:        'hsl(var(--primary-foreground))',
              fontWeight:   700,
              fontSize:     14,
              cursor:       (step === 0 ? !canProceedStep0 : !canProceedStep1) ? 'not-allowed' : 'pointer',
              opacity:      (step === 0 ? !canProceedStep0 : !canProceedStep1) ? 0.4 : 1,
              transition:   'all 0.15s',
            }}
          >
            Continue
          </button>
        ) : (
          <button
            onClick={handleFinish}
            style={{
              flex:         1,
              padding:      '12px 24px',
              background:   'hsl(var(--primary))',
              border:       'none',
              borderRadius: '8px',
              color:        'hsl(var(--primary-foreground))',
              fontWeight:   700,
              fontSize:     14,
              cursor:       'pointer',
              transition:   'all 0.15s',
            }}
          >
            Run it →
          </button>
        )}
      </div>

      {/* Step label */}
      <p style={{ marginTop: 16, fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
        Step {step + 1} of 3 · {steps[step].label}
      </p>
    </div>
  );
}

/* ── Step 1: Name your project ── */
function Step1({
  projectName,
  setProjectName,
  description,
  setDescription,
}: {
  projectName:    string;
  setProjectName: (v: string) => void;
  description:    string;
  setDescription: (v: string) => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1
          style={{
            fontSize:     32,
            fontWeight:   700,
            fontFamily:   'var(--font-display)',
            color:        'hsl(var(--foreground))',
            letterSpacing: '-0.02em',
            marginBottom:  8,
          }}
        >
          What are you building?
        </h1>
        <p style={{ fontSize: 14, color: 'hsl(var(--muted-foreground))' }}>
          Give your workspace a name — you can always change it
        </p>
      </div>

      <input
        autoFocus
        type="text"
        value={projectName}
        onChange={(e) => setProjectName(e.target.value)}
        placeholder="e.g. Content Research, API Review…"
        style={{
          width:        '100%',
          padding:      '14px 16px',
          background:   'hsl(var(--surface))',
          border:       `1px solid ${projectName.length >= 3 ? 'hsl(var(--primary))' : 'hsl(var(--border))'}`,
          borderRadius: '8px',
          color:        'hsl(var(--foreground))',
          fontSize:     16,
          fontWeight:   500,
          outline:      'none',
          fontFamily:   'var(--font-sans)',
          transition:   'border-color 0.15s',
        }}
      />

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Optionally describe what this project is for…"
        rows={3}
        style={{
          width:        '100%',
          padding:      '12px 16px',
          background:   'hsl(var(--surface))',
          border:       '1px solid hsl(var(--border))',
          borderRadius: '8px',
          color:        'hsl(var(--foreground))',
          fontSize:     13,
          outline:      'none',
          resize:       'none',
          fontFamily:   'var(--font-sans)',
        }}
      />
    </div>
  );
}

/* ── Step 2: Add your agents ── */
function Step2({
  selectedAnchors,
  onToggle,
}: {
  selectedAnchors: string[];
  onToggle:        (id: string) => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1
          style={{
            fontSize:     32,
            fontWeight:   700,
            fontFamily:   'var(--font-display)',
            color:        'hsl(var(--foreground))',
            letterSpacing: '-0.02em',
            marginBottom:  8,
          }}
        >
          Add your AI agents
        </h1>
        <p style={{ fontSize: 14, color: 'hsl(var(--muted-foreground))' }}>
          Each agent specialises in one thing. You&apos;ll need at least two.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {ANCHOR_TEMPLATES.map((tmpl) => {
          const selected = selectedAnchors.includes(tmpl.id);
          return (
            <button
              key={tmpl.id}
              onClick={() => onToggle(tmpl.id)}
              style={{
                display:      'flex',
                alignItems:   'center',
                gap:          14,
                padding:      '14px 16px',
                background:   selected ? 'hsl(var(--primary) / 0.12)' : 'hsl(var(--surface))',
                border:       `1px solid ${selected ? 'hsl(var(--primary) / 0.5)' : 'hsl(var(--border))'}`,
                borderRadius: '10px',
                cursor:       'pointer',
                textAlign:    'left',
                transition:   'all 0.15s',
                width:        '100%',
              }}
            >
              <span style={{ fontSize: 22, flexShrink: 0 }}>{tmpl.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'hsl(var(--foreground))', marginBottom: 2 }}>
                  {tmpl.name}
                </div>
                <div style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
                  {tmpl.role}
                </div>
              </div>
              {/* Checkmark */}
              <div
                style={{
                  width:        20,
                  height:       20,
                  borderRadius: '50%',
                  background:   selected ? 'hsl(var(--primary))' : 'transparent',
                  border:       `1.5px solid ${selected ? 'hsl(var(--primary))' : 'hsl(var(--border))'}`,
                  display:      'flex',
                  alignItems:   'center',
                  justifyContent: 'center',
                  flexShrink:   0,
                  transition:   'all 0.15s',
                }}
              >
                {selected && <Check size={11} color="hsl(var(--primary-foreground))" strokeWidth={3} />}
              </div>
            </button>
          );
        })}
      </div>

      {selectedAnchors.length > 0 && (
        <p style={{ fontSize: 12, color: 'hsl(var(--primary))' }}>
          {selectedAnchors.length} agent{selectedAnchors.length > 1 ? 's' : ''} selected
          {selectedAnchors.length < 2 && ' · select one more to continue'}
        </p>
      )}
    </div>
  );
}

/* ── Step 3: First run ── */
function Step3({
  projectName,
  taskInput,
  setTaskInput,
}: {
  projectName:  string;
  taskInput:    string;
  setTaskInput: (v: string) => void;
}) {
  const exampleTask = projectName
    ? `Analyse recent trends in ${projectName.toLowerCase()} and write a summary report`
    : 'Analyse recent trends in AI agents and write a summary report';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1
          style={{
            fontSize:     32,
            fontWeight:   700,
            fontFamily:   'var(--font-display)',
            color:        'hsl(var(--foreground))',
            letterSpacing: '-0.02em',
            marginBottom:  8,
          }}
        >
          Run a quick test
        </h1>
        <p style={{ fontSize: 14, color: 'hsl(var(--muted-foreground))' }}>
          Try a task to see your agents work together. We&apos;ve pre-filled one based on your project.
        </p>
      </div>

      <textarea
        value={taskInput || exampleTask}
        onChange={(e) => setTaskInput(e.target.value)}
        rows={3}
        style={{
          width:        '100%',
          padding:      '14px 16px',
          background:   'hsl(var(--surface))',
          border:       '1px solid hsl(var(--border))',
          borderRadius: '8px',
          color:        'hsl(var(--foreground))',
          fontSize:     14,
          outline:      'none',
          resize:       'none',
          fontFamily:   'var(--font-sans)',
          lineHeight:   1.6,
        }}
      />

      {/* Preview of what will happen */}
      <div
        style={{
          background:   'hsl(var(--surface))',
          border:       '1px solid hsl(var(--border-subtle))',
          borderRadius: '10px',
          padding:      '14px 16px',
          display:      'flex',
          flexDirection: 'column',
          gap:          8,
        }}
      >
        {[
          'Orchestrator will plan your task',
          'Agents will work in parallel',
          'Results are combined for you',
        ].map((step, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
            <div
              style={{
                width:          18,
                height:         18,
                borderRadius:   '50%',
                background:     'hsl(var(--primary))',
                color:          'hsl(var(--primary-foreground))',
                fontSize:       10,
                fontWeight:     700,
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                flexShrink:     0,
              }}
            >
              {i + 1}
            </div>
            {step}
          </div>
        ))}
      </div>
    </div>
  );
}
