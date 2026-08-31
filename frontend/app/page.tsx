import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Zap, GitBranch, Cpu, Globe, Lock, BarChart3 } from 'lucide-react';
import { FeatureCard } from '@/components/landing/FeatureCard';

export const metadata: Metadata = {
  title: 'Apex — Multi-Agent AI Platform',
  description:
    'Run multiple AI agents in parallel. The Legend orchestrator decomposes your task and assigns specialist Anchors — all streaming in real time.',
};

const FEATURES = [
  {
    icon:  Zap,
    title: 'Legend Engine',
    desc:  'A master orchestrator that decomposes your task into parallel subtasks and assigns each to a specialist Anchor agent.',
    color: 'hsl(261, 80%, 60%)',
  },
  {
    icon:  GitBranch,
    title: 'Parallel Anchors',
    desc:  'Multiple AI agents work simultaneously — a task that takes 10 min sequentially is done in ~2 min with 5 anchors.',
    color: 'hsl(200, 80%, 60%)',
  },
  {
    icon:  Globe,
    title: 'Model Agnostic',
    desc:  'Use GPT-4o, Claude 3.5, Gemini, or local Ollama models. Mix providers. No vendor lock-in.',
    color: 'hsl(142, 70%, 45%)',
  },
  {
    icon:  Cpu,
    title: 'Live Graph View',
    desc:  'Watch the task graph update in real time as Legend splits work and anchors stream their responses.',
    color: 'hsl(38, 92%, 55%)',
  },
  {
    icon:  Lock,
    title: 'Direct Anchor Messaging',
    desc:  "Message any anchor directly, inject context mid-session, or override the Legend's decisions.",
    color: 'hsl(280, 70%, 60%)',
  },
  {
    icon:  BarChart3,
    title: 'Cost-Aware Routing',
    desc:  'Instruct Legend to minimize cost, maximize speed, or maximize quality — it routes accordingly.',
    color: 'hsl(0, 84%, 60%)',
  },
];

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'hsl(var(--background))' }}>

      {/* Nav */}
      <nav
        style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          padding:        '18px 40px',
          borderBottom:   '1px solid hsl(var(--border))',
          background:     'hsl(var(--card) / 0.7)',
          backdropFilter: 'blur(12px)',
          position:       'sticky',
          top:            0,
          zIndex:         50,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ background: 'linear-gradient(135deg, hsl(261,80%,55%), hsl(280,70%,60%))', borderRadius: 10, padding: 8, display: 'flex', boxShadow: '0 4px 12px hsl(261,80%,55% / 0.4)' }}>
            <Zap size={18} color="white" fill="white" />
          </div>
          <span
            style={{
              fontSize:   22,
              fontWeight: 900,
              background: 'linear-gradient(135deg, hsl(261,80%,80%), hsl(200,80%,75%))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Apex
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <a
            href="https://github.com/SurajsinghBayas/apex"
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))', textDecoration: 'none', fontWeight: 500 }}
          >
            GitHub
          </a>
          <Link
            href="/dashboard"
            style={{
              background:   'linear-gradient(135deg, hsl(261,80%,55%), hsl(280,70%,60%))',
              border:       'none',
              borderRadius: '10px',
              padding:      '9px 20px',
              color:        'white',
              fontWeight:   700,
              fontSize:     14,
              textDecoration: 'none',
              display:      'flex',
              alignItems:   'center',
              gap:          6,
              boxShadow:    '0 4px 14px hsl(261,80%,55% / 0.4)',
            }}
          >
            Launch App <ArrowRight size={14} />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ textAlign: 'center', padding: '100px 24px 80px', position: 'relative', overflow: 'hidden' }}>
        <div
          style={{
            position:      'absolute',
            top:           '50%',
            left:          '50%',
            transform:     'translate(-50%, -60%)',
            width:         800,
            height:        500,
            background:    'radial-gradient(ellipse, hsl(261,80%,40% / 0.2) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            display:       'inline-flex',
            alignItems:    'center',
            gap:           8,
            background:    'hsl(261,80%,20% / 0.4)',
            border:        '1px solid hsl(261,80%,40% / 0.4)',
            borderRadius:  '100px',
            padding:       '5px 14px',
            fontSize:      12,
            fontWeight:    600,
            color:         'hsl(261,80%,75%)',
            marginBottom:  28,
            letterSpacing: '0.05em',
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'hsl(261,80%,70%)', display: 'inline-block' }} />
          PHASE 1 — LIVE DEMO
        </div>

        <h1
          style={{
            fontSize:     'clamp(40px, 6vw, 72px)',
            fontWeight:   900,
            lineHeight:   1.05,
            marginBottom: 24,
            background:   'linear-gradient(135deg, white 30%, hsl(261,80%,75%) 70%, hsl(200,80%,75%))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          Run multiple AI agents
          <br />
          in parallel, in seconds
        </h1>

        <p
          style={{
            fontSize:    'clamp(16px, 2vw, 20px)',
            color:       'hsl(var(--muted-foreground))',
            maxWidth:    600,
            margin:      '0 auto 40px',
            lineHeight:  1.7,
          }}
        >
          {"Apex's "}
          <strong style={{ color: 'white' }}>Legend</strong>
          {' orchestrator decomposes your task and assigns it to specialist '}
          <strong style={{ color: 'white' }}>Anchor</strong>
          {' agents — all streaming simultaneously. No coding required.'}
        </p>

        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            href="/dashboard"
            style={{
              background:     'linear-gradient(135deg, hsl(261,80%,55%), hsl(280,70%,60%))',
              borderRadius:   '12px',
              padding:        '14px 32px',
              color:          'white',
              fontWeight:     700,
              fontSize:       16,
              textDecoration: 'none',
              display:        'flex',
              alignItems:     'center',
              gap:            8,
              boxShadow:      '0 8px 24px hsl(261,80%,55% / 0.4)',
            }}
          >
            Try it free <ArrowRight size={16} />
          </Link>
          <a
            href="https://github.com/SurajsinghBayas/apex"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background:     'hsl(var(--card))',
              border:         '1px solid hsl(var(--border))',
              borderRadius:   '12px',
              padding:        '14px 28px',
              color:          'hsl(var(--foreground))',
              fontWeight:     600,
              fontSize:       16,
              textDecoration: 'none',
              display:        'flex',
              alignItems:     'center',
              gap:            8,
            }}
          >
            View on GitHub
          </a>
        </div>
      </section>

      {/* Features grid — uses Client Component for hover interactivity */}
      <section style={{ padding: '60px 40px 80px', maxWidth: 1200, margin: '0 auto' }}>
        <h2 style={{ fontSize: 32, fontWeight: 800, textAlign: 'center', marginBottom: 48, color: 'white' }}>
          Everything you need to orchestrate AI agents
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
          {FEATURES.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop:      '1px solid hsl(var(--border))',
          padding:        '24px 40px',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          flexWrap:       'wrap',
          gap:            12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Zap size={14} color="hsl(261,80%,60%)" />
          <span style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
            Apex — Multi-Agent AI Harness
          </span>
        </div>
        <div style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
          Built by Suraj Bayas, Pratik Amane, Aman Rahangdale &amp; Tarang Shah
        </div>
      </footer>
    </div>
  );
}
