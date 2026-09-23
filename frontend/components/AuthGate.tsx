'use client';

import { useEffect, useState } from 'react';
import { getToken, clearSession } from '@/lib/auth';
import { api } from '@/lib/api';

/**
 * AuthGate — classroom door. Backend sessions need a JWT, so any page
 * that talks to the Teacher renders this first when signed out.
 * Sign in or enroll (register); the token is stored locally.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setToken(getToken());
    setReady(true);
    const sync = () => setToken(getToken());
    window.addEventListener('apex:auth', sync);
    return () => window.removeEventListener('apex:auth', sync);
  }, []);

  async function submit() {
    if (!email.includes('@') || password.length < 8) {
      setError('Email looks off, and passwords need 8+ characters.');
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
      setToken(getToken());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reach the school office (backend). Is it running on :3001?');
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return null;
  if (token) return <>{children}</>;

  return (
    <div
      style={{
        minHeight: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
      }}
    >
      <div className="index-card" style={{ width: '100%', maxWidth: 400, borderRadius: 10, padding: '28px 26px', position: 'relative' }}>
        <span className="tape-strip" aria-hidden style={{ position: 'absolute', top: -11, left: '50%', transform: 'translateX(-50%) rotate(-2deg)' }} />
        <div className="font-hand" style={{ fontSize: 32, fontWeight: 700, lineHeight: 1, marginBottom: 4 }}>
          Hall pass needed
        </div>
        <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', marginBottom: 20 }}>
          Sign in so the Teacher knows whose class this is. Keys stay on your device.
        </p>

        <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
          {(['register', 'login'] as const).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(null); }}
              style={{
                flex: 1,
                padding: '9px',
                background: mode === m ? 'hsl(var(--raised))' : 'transparent',
                border: `1px solid ${mode === m ? 'hsl(var(--border-strong))' : 'hsl(var(--border))'}`,
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                color: mode === m ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
                textTransform: 'capitalize',
              }}
            >
              {m === 'register' ? 'Enroll' : 'Sign in'}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {mode === 'register' && (
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name (optional)"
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
      </div>
    </div>
  );
}

export function SignOutButton() {
  return (
    <button
      onClick={() => { clearSession(); window.location.href = '/'; }}
      title="Sign out"
      style={{
        background: 'transparent',
        border: '1px solid hsl(var(--border))',
        borderRadius: 8,
        padding: '6px 10px',
        fontSize: 11,
        color: 'hsl(var(--muted-foreground))',
        cursor: 'pointer',
      }}
    >
      Sign out
    </button>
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
