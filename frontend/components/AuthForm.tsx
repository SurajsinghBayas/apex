'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';

/**
 * Shared classroom auth form for /login and /register.
 * Chalkboard header, index-card body, ?next= redirect after success.
 */
export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams?.get('next') || '/dashboard';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!email.includes('@') || password.length < 8) {
      setError('That email looks off, and passwords need 8+ characters.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (mode === 'register') {
        await api.auth.register({ email: email.trim(), password, name: name.trim() || undefined });
      } else {
        await api.auth.login({ email: email.trim(), password });
      }
      router.push(next);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reach the school office (backend). Is it running on :3001?'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
        background: 'hsl(var(--background))',
      }}
    >
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div className="chalkboard" style={{ padding: '20px 22px 16px', marginBottom: 20, textAlign: 'center' }}>
          <div className="font-hand" style={{ fontSize: 34, color: 'hsl(var(--chalk))', lineHeight: 1 }}>
            {mode === 'register' ? 'Enroll at Apex' : 'Welcome back'}
          </div>
          <div style={{ fontSize: 11, color: 'hsl(var(--chalk-dim))', fontFamily: 'var(--font-mono)', marginTop: 6 }}>
            {mode === 'register' ? 'PAPER CO. · EST. TODAY' : 'TAKE YOUR SEAT'}
          </div>
        </div>

        <div className="index-card" style={{ borderRadius: 10, padding: '24px 22px', position: 'relative' }}>
          <span className="tape-strip" aria-hidden style={{ position: 'absolute', top: -11, left: '50%', transform: 'translateX(-50%) rotate(-2deg)' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {mode === 'register' && (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name (optional)"
                autoComplete="name"
                style={inputStyle}
              />
            )}
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@school.edu"
              type="email"
              autoComplete="email"
              style={inputStyle}
            />
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (8+ characters)"
              type="password"
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
              style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
            />
            {error && (
              <div style={{ fontSize: 12, color: 'hsl(var(--error))', background: 'hsl(var(--error) / 0.07)', border: '1px solid hsl(var(--error) / 0.3)', borderRadius: 8, padding: '8px 12px' }}>
                {error}
              </div>
            )}
            <button
              onClick={submit}
              disabled={busy}
              style={{
                padding: '11px',
                background: 'hsl(var(--primary))',
                border: 'none',
                borderRadius: 8,
                color: 'hsl(var(--primary-foreground))',
                fontWeight: 700,
                fontSize: 13,
                cursor: busy ? 'not-allowed' : 'pointer',
                opacity: busy ? 0.7 : 1,
              }}
            >
              {busy ? 'Checking the roster…' : mode === 'register' ? 'Enroll me' : 'Let me in'}
            </button>
          </div>

          <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', textAlign: 'center', marginTop: 16 }}>
            {mode === 'register' ? (
              <>Already enrolled? <AuthLink href={`/login?next=${encodeURIComponent(next)}`} label="Sign in" /></>
            ) : (
              <>New here? <AuthLink href={`/register?next=${encodeURIComponent(next)}`} label="Enroll free" /></>
            )}
          </p>
        </div>

        <p style={{ textAlign: 'center', marginTop: 16 }}>
          <Link href="/" style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', textDecoration: 'none' }}>
            ← Back to the schoolyard
          </Link>
        </p>
      </div>
    </div>
  );
}

function AuthLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} style={{ color: 'hsl(var(--primary))', fontWeight: 600, textDecoration: 'none' }}>
      {label}
    </Link>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'hsl(var(--surface))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 8,
  padding: '10px 12px',
  color: 'hsl(var(--foreground))',
  fontSize: 13,
  outline: 'none',
};
