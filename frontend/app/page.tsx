'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { getToken, getUser, type ApexUser } from '@/lib/auth';
import {
  Crown,
  Users,
  Zap,
  ArrowRight,
  Terminal,
  MessageSquare,
  GitBranch,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

/* ─── Apex mark ─────────────────────────────────────────────── */
function ApexMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-label="Apex">
      <path d="M12 3L22 19H2L12 3Z" fill="none" stroke="hsl(38,92%,50%)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M7.5 14H16.5" stroke="hsl(38,92%,50%)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* ─── Captain / member visual chips ─────────────────────────── */
function CaptainChip() {
  return (
    <div
      className="animate-captain-glow"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '6px 14px',
        borderRadius: 100,
        background: 'hsl(var(--captain) / 0.1)',
        border: '1px solid hsl(var(--captain) / 0.4)',
        color: 'hsl(var(--captain))',
        fontSize: 12,
        fontWeight: 700,
        fontFamily: 'var(--font-mono)',
        letterSpacing: '0.04em',
      }}
    >
      <Crown size={13} /> WORLD&apos;S BEST TEACHER
    </div>
  );
}

function MemberChip({ label }: { label: string }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '5px 12px',
        borderRadius: 100,
        background: 'hsl(var(--member) / 0.08)',
        border: '1px solid hsl(var(--member) / 0.3)',
        color: 'hsl(var(--member))',
        fontSize: 11,
        fontWeight: 600,
        fontFamily: 'var(--font-mono)',
      }}
    >
      <Users size={11} /> {label}
    </div>
  );
}

/* ─── Feature card ──────────────────────────────────────────── */
function FeatureCard({
  icon: Icon,
  title,
  desc,
  delay = 0,
}: {
  icon: typeof Crown;
  title: string;
  desc: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay }}
      style={{
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 14,
        padding: '20px 22px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: 'hsl(var(--captain) / 0.1)',
          border: '1px solid hsl(var(--captain) / 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'hsl(var(--captain))',
        }}
      >
        <Icon size={17} />
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>
        {title}
      </div>
      <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', lineHeight: 1.6 }}>{desc}</p>
    </motion.div>
  );
}

/* ─── Page ──────────────────────────────────────────────────── */
export default function LandingPage() {
  const [user, setUser] = useState<ApexUser | null>(null);

  useEffect(() => {
    const sync = () => setUser(getToken() ? getUser() : null);
    sync();
    window.addEventListener('apex:auth', sync);
    return () => window.removeEventListener('apex:auth', sync);
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'hsl(var(--background))', color: 'hsl(var(--foreground))' }}>
      {/* ── Nav ── */}
      <header
        className="glass"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          height: 56,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ApexMark size={20} />
          <span style={{ fontSize: 16, fontWeight: 800, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
            Apex
          </span>
        </div>
        <nav style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {user ? (
            <Link
              href="/dashboard"
              style={{
                padding: '7px 16px',
                background: 'hsl(var(--primary))',
                border: 'none',
                borderRadius: 8,
                color: 'hsl(var(--primary-foreground))',
                fontWeight: 700,
                fontSize: 12,
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              Open homeroom <ArrowRight size={13} />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                style={{
                  padding: '7px 14px',
                  fontWeight: 600,
                  fontSize: 12,
                  color: 'hsl(var(--muted-foreground))',
                  textDecoration: 'none',
                }}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                style={{
                  padding: '7px 16px',
                  background: 'hsl(var(--primary))',
                  border: 'none',
                  borderRadius: 8,
                  color: 'hsl(var(--primary-foreground))',
                  fontWeight: 700,
                  fontSize: 12,
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                Enroll free <ArrowRight size={13} />
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* ── Hero ── */}
      <section
        className="hero-grid"
        style={{
          position: 'relative',
          padding: '96px 24px 80px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Ambient glow */}
        <div
          style={{
            position: 'absolute',
            top: -120,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 720,
            height: 420,
            background: 'radial-gradient(ellipse at center, hsl(var(--captain) / 0.12), transparent 65%)',
            pointerEvents: 'none',
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, maxWidth: 760, position: 'relative' }}
        >
          <CaptainChip />

          <h1
            style={{
              fontSize: 'clamp(36px, 6vw, 64px)',
              fontWeight: 800,
              fontFamily: 'var(--font-display)',
              letterSpacing: '-0.03em',
              lineHeight: 1.05,
            }}
          >
            One teacher.
            <br />
            <span style={{ color: 'hsl(var(--captain))' }}>A whole classroom of agents.</span>
          </h1>

          <p style={{ fontSize: 16, color: 'hsl(var(--muted-foreground))', maxWidth: 560, lineHeight: 1.7 }}>
            Tell the <strong style={{ color: 'hsl(var(--foreground))' }}>Teacher</strong> what&apos;s due.
            It writes the lesson plan, seats the right <strong style={{ color: 'hsl(var(--member))' }}>students</strong>,
            and hands you back a graded report card — no homework required.
          </p>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link
              href={user ? '/session/new' : '/register?next=/onboarding'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '13px 28px',
                background: 'hsl(var(--primary))',
                border: 'none',
                borderRadius: 10,
                color: 'hsl(var(--primary-foreground))',
                fontWeight: 700,
                fontSize: 14,
                textDecoration: 'none',
              }}
            >
              <Zap size={15} /> {user ? 'Start a class' : 'Enroll your class'}
            </Link>
            <Link
              href="/dashboard"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '13px 28px',
                background: 'hsl(var(--raised))',
                border: '1px solid hsl(var(--border))',
                borderRadius: 10,
                color: 'hsl(var(--foreground))',
                fontWeight: 600,
                fontSize: 14,
                textDecoration: 'none',
              }}
            >
              <Terminal size={15} /> Visit homeroom
            </Link>
          </div>

          {/* Team strip */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
            <MemberChip label="Researcher" />
            <MemberChip label="Writer" />
            <MemberChip label="Coder" />
            <MemberChip label="Critic" />
            <MemberChip label="Analyst" />
          </div>
        </motion.div>
      </section>

      {/* ── How it works ── */}
      <section style={{ padding: '72px 24px', maxWidth: 1080, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div
            style={{
              display: 'inline-block',
              padding: '4px 12px',
              borderRadius: 100,
              background: 'hsl(var(--indigo) / 0.1)',
              border: '1px solid hsl(var(--indigo) / 0.3)',
              color: 'hsl(var(--indigo))',
              fontSize: 11,
              fontWeight: 700,
              fontFamily: 'var(--font-mono)',
              letterSpacing: '0.06em',
              marginBottom: 14,
            }}
          >
            HOW IT WORKS
          </div>
          <h2 style={{ fontSize: 30, fontWeight: 800, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
            You ring the bell. The Teacher runs the class.
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
          {[
            {
              step: '01',
              icon: MessageSquare,
              title: 'Write it on the board',
              desc: 'Describe what is due in plain English. No prompts, no pipelines, no homework.',
            },
            {
              step: '02',
              icon: GitBranch,
              title: 'Teacher plans',
              desc: 'The teacher splits the lesson into parallel assignments and seats the right students.',
            },
            {
              step: '03',
              icon: Users,
              title: 'Students work',
              desc: 'Specialist students work in parallel, pass notes, and show their work live.',
            },
            {
              step: '04',
              icon: Sparkles,
              title: 'Report card',
              desc: 'The teacher grades everything into one report card with a gold star.',
            },
          ].map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              style={{
                background: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: 14,
                padding: '22px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <s.icon size={18} color="hsl(var(--captain))" />
                <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'hsl(var(--muted-foreground))' }}>
                  {s.step}
                </span>
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, fontFamily: 'var(--font-display)' }}>{s.title}</div>
              <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', lineHeight: 1.6 }}>{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Two modes ── */}
      <section style={{ padding: '72px 24px', maxWidth: 1080, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h2 className="font-hand" style={{ fontSize: 36, fontWeight: 700, lineHeight: 1 }}>
            Two kinds of students, one classroom
          </h2>
          <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))', marginTop: 8 }}>
            The mode describes you — never the agents. Switch anytime in Settings.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
          <FeatureCard
            icon={MessageSquare}
            title="Simple"
            desc="Just write the lesson. The Teacher seats students, picks brains, and hands back a graded report card — zero jargon."
            delay={0}
          />
          <FeatureCard
            icon={Terminal}
            title="Pro"
            desc="Pick providers per student, pass notes mid-class, read the seating map, and audit every detention slip."
            delay={0.08}
          />
          <FeatureCard
            icon={ShieldCheck}
            title="Your keys, your models"
            desc="Bring Bedrock, OpenAI, Anthropic, Groq, OpenRouter, or local Ollama. Keys are encrypted and never leave your desk."
            delay={0.16}
          />
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '80px 24px 96px', textAlign: 'center' }}>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          style={{
            maxWidth: 640,
            margin: '0 auto',
            background: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: 20,
            padding: '48px 32px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <Crown size={28} color="hsl(var(--captain))" />
          <h2 className="font-hand" style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.05 }}>
            Ring the bell on your first class
          </h2>
          <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
            Enroll free, write one lesson, watch five students do the homework.
          </p>
          <Link
            href="/register?next=/onboarding"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 26px',
              background: 'hsl(var(--primary))',
              border: 'none',
              borderRadius: 10,
              color: 'hsl(var(--primary-foreground))',
              fontWeight: 700,
              fontSize: 14,
              textDecoration: 'none',
            }}
          >
            Start onboarding <ArrowRight size={14} />
          </Link>
        </motion.div>
      </section>

      {/* ── Footer ── */}
      <footer
        style={{
          borderTop: '1px solid hsl(var(--border))',
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 11,
          color: 'hsl(var(--muted-foreground))',
          fontFamily: 'var(--font-mono)',
        }}
      >
        <span>Apex Paper Co. — class is in session</span>
        <span>Teacher · Students · Gold stars</span>
      </footer>
    </div>
  );
}
