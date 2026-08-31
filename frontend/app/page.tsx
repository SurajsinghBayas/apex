import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Zap, GitBranch, Cpu, Globe, Lock, BarChart3 } from 'lucide-react';
import { FeatureCard } from '@/components/landing/FeatureCard';

export const metadata: Metadata = {
  title: 'Apex — Multi-Agent AI Platform',
  description:
    'Run multiple AI agents in parallel. The orchestrator decomposes your task and assigns specialist agents — all streaming in real time.',
};

const FEATURES = [
  {
    icon:  Zap,
    title: 'Orchestrator Engine',
    desc:  'A project manager that decomposes your task into parallel subtasks and assigns each to a specialist agent.',
    color: 'hsl(38,92%,55%)',
  },
  {
    icon:  GitBranch,
    title: 'Parallel Agents',
    desc:  'Multiple AI agents work simultaneously — a task that takes 10 min sequentially is done in ~2 min with 5 agents.',
    color: 'hsl(142,70%,45%)',
  },
  {
    icon:  Globe,
    title: 'Model Agnostic',
    desc:  'Use GPT-4o, Claude 3.5, Gemini, or local Ollama models. Mix providers. No vendor lock-in.',
    color: 'hsl(217,91%,60%)',
  },
  {
    icon:  Cpu,
    title: 'Live Graph View',
    desc:  'Watch the task graph update in real time as the orchestrator splits work and agents stream their responses.',
    color: 'hsl(38,92%,55%)',
  },
  {
    icon:  Lock,
    title: 'Agent Messaging',
    desc:  'Message any agent directly, inject context mid-session, or override the orchestrator\'s decisions.',
    color: 'hsl(142,70%,45%)',
  },
  {
    icon:  BarChart3,
    title: 'Cost-Aware Routing',
    desc:  'Instruct the orchestrator to minimise cost, maximise speed, or maximise quality — it routes accordingly.',
    color: 'hsl(217,91%,60%)',
  },
];

// Apex wordmark SVG
function ApexLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-label="Apex logo">
      <path d="M12 3L22 19H2L12 3Z" fill="none" stroke="hsl(38,92%,50%)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M7.5 14H16.5" stroke="hsl(38,92%,50%)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'hsl(var(--background))' }}>

      {/* ── Nav ── */}
      <nav
        style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          padding:        '16px 40px',
          borderBottom:   '1px solid hsl(var(--border))',
          background:     'hsl(var(--card) / 0.8)',
          backdropFilter: 'blur(12px)',
          position:       'sticky',
          top:            0,
          zIndex:         50,
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ApexLogo size={22} />
          <span
            style={{
              fontSize:    20,
              fontWeight:  800,
              fontFamily:  'var(--font-display)',
              color:       'hsl(var(--foreground))',
              letterSpacing: '-0.02em',
            }}
          >
            Apex
          </span>
        </div>

        {/* Nav actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <a
            href="https://github.com/SurajsinghBayas/apex"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontSize:       13,
              color:          'hsl(var(--muted-foreground))',
              textDecoration: 'none',
              fontWeight:     500,
            }}
          >
            GitHub
          </a>
          <Link
            href="/onboarding"
            style={{
              background:     'hsl(var(--primary))',
              border:         'none',
              borderRadius:   '8px',
              padding:        '8px 18px',
              color:          'hsl(var(--primary-foreground))',
              fontWeight:     700,
              fontSize:       13,
              textDecoration: 'none',
              display:        'flex',
              alignItems:     'center',
              gap:            5,
            }}
          >
            Get started <ArrowRight size={13} />
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section
        style={{
          textAlign:  'center',
          padding:    '100px 24px 80px',
          position:   'relative',
          overflow:   'hidden',
        }}
      >
        {/* Subtle ambient glow — amber, not purple */}
        <div
          style={{
            position:      'absolute',
            top:           '50%',
            left:          '50%',
            transform:     'translate(-50%, -60%)',
            width:         700,
            height:        400,
            background:    'radial-gradient(ellipse, hsl(38,92%,40% / 0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        {/* Phase badge */}
        <div
          style={{
            display:       'inline-flex',
            alignItems:    'center',
            gap:           8,
            background:    'hsl(38 92% 50% / 0.08)',
            border:        '1px solid hsl(38 92% 50% / 0.2)',
            borderRadius:  '100px',
            padding:       '4px 14px',
            fontSize:      11,
            fontWeight:    600,
            color:         'hsl(38,92%,55%)',
            marginBottom:  28,
            letterSpacing: '0.06em',
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'hsl(38,92%,55%)', display: 'inline-block' }} />
          PHASE 1 — LIVE DEMO
        </div>

        <h1
          style={{
            fontSize:     'clamp(36px, 5.5vw, 68px)',
            fontWeight:   800,
            fontFamily:   'var(--font-display)',
            lineHeight:   1.06,
            marginBottom: 24,
            color:        'hsl(var(--foreground))',
            letterSpacing: '-0.03em',
          }}
        >
          Run multiple AI agents
          <br />
          <span style={{ color: 'hsl(38,92%,55%)' }}>in parallel</span>, in seconds
        </h1>

        <p
          style={{
            fontSize:    'clamp(15px, 2vw, 18px)',
            color:       'hsl(var(--muted-foreground))',
            maxWidth:    560,
            margin:      '0 auto 40px',
            lineHeight:  1.7,
          }}
        >
          {'Apex\'s '}
          <strong style={{ color: 'hsl(var(--foreground))' }}>orchestrator</strong>
          {' decomposes your task and assigns it to specialist '}
          <strong style={{ color: 'hsl(var(--foreground))' }}>agents</strong>
          {' — all streaming simultaneously. No coding required.'}
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            href="/onboarding"
            style={{
              background:     'hsl(var(--primary))',
              borderRadius:   '8px',
              padding:        '13px 28px',
              color:          'hsl(var(--primary-foreground))',
              fontWeight:     700,
              fontSize:       15,
              textDecoration: 'none',
              display:        'flex',
              alignItems:     'center',
              gap:            7,
            }}
          >
            Try it free <ArrowRight size={15} />
          </Link>
          <a
            href="https://github.com/SurajsinghBayas/apex"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background:     'hsl(var(--card))',
              border:         '1px solid hsl(var(--border))',
              borderRadius:   '8px',
              padding:        '13px 24px',
              color:          'hsl(var(--foreground))',
              fontWeight:     600,
              fontSize:       15,
              textDecoration: 'none',
            }}
          >
            View on GitHub
          </a>
        </div>
      </section>

      {/* ── Features grid ── */}
      <section style={{ padding: '40px 40px 80px', maxWidth: 1200, margin: '0 auto' }}>
        <h2
          style={{
            fontSize:    28,
            fontWeight:  700,
            fontFamily:  'var(--font-display)',
            textAlign:   'center',
            marginBottom: 40,
            color:       'hsl(var(--foreground))',
            letterSpacing: '-0.01em',
          }}
        >
          Everything you need to orchestrate AI agents
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {FEATURES.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer
        style={{
          borderTop:      '1px solid hsl(var(--border))',
          padding:        '20px 40px',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          flexWrap:       'wrap',
          gap:            12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ApexLogo size={14} />
          <span style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
            Apex — Multi-Agent AI Platform
          </span>
        </div>
        <div style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
          Built by Suraj Bayas, Pratik Amane, Aman Rahangdale &amp; Tarang Shah
        </div>
      </footer>
    </div>
  );
}
