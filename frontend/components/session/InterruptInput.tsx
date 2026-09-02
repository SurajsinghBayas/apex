'use client';

import { useState } from 'react';
import { useSessionStore } from '@/store/sessionStore';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

interface InterruptInputProps {
  /** The anchor to inject context into. If undefined, uses the session-level relay. */
  anchorId?: string;
}

export function InterruptInput({ anchorId }: InterruptInputProps) {
  const [message, setMessage]   = useState('');
  const [pending, setPending]   = useState(false);
  const [toast, setToast]       = useState<string | null>(null);
  const [error, setError]       = useState<string | null>(null);
  const sessionId = useSessionStore((s) => s.sessionId);

  function showToast(msg: string, isError = false) {
    if (isError) setError(msg);
    else         setToast(msg);
    setTimeout(() => { setToast(null); setError(null); }, 4000);
  }

  async function handleSend() {
    if (!message.trim() || pending) return;
    setPending(true);
    setError(null);

    try {
      const url = anchorId
        ? `${BASE}/anchors/${anchorId}/inject?sessionId=${sessionId ?? ''}`
        : `${BASE}/session/${sessionId}/inject`;

      const res = await fetch(url, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ content: message.trim() }),
        credentials: 'include',
      });

      if (!res.ok) throw new Error(`Server returned ${res.status}`);

      setMessage('');
      showToast('↯ Context injected — relay agent will respond');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Injection failed', true);
    } finally {
      setPending(false);
    }
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div style={{ position: 'relative' }}>
      {/* Amber toast — injection confirmed */}
      {toast && (
        <div
          className="animate-slide-in-up"
          style={{
            position:     'absolute',
            bottom:       '100%',
            left:         0,
            right:        0,
            marginBottom: 6,
            background:   'hsl(var(--amber) / 0.12)',
            border:       '1px solid hsl(var(--amber) / 0.4)',
            borderRadius: '8px',
            padding:      '8px 12px',
            fontSize:     12,
            color:        'hsl(var(--amber))',
            fontFamily:   'var(--font-mono)',
            zIndex:       10,
          }}
        >
          {toast}
        </div>
      )}

      {/* Error toast */}
      {error && (
        <div
          className="animate-slide-in-up"
          style={{
            position:     'absolute',
            bottom:       '100%',
            left:         0,
            right:        0,
            marginBottom: 6,
            background:   'hsl(var(--red) / 0.1)',
            border:       '1px solid hsl(var(--red) / 0.4)',
            borderRadius: '8px',
            padding:      '8px 12px',
            fontSize:     12,
            color:        'hsl(var(--red))',
            fontFamily:   'var(--font-mono)',
            zIndex:       10,
          }}
        >
          {error}
        </div>
      )}

      {/* Input row */}
      <div
        style={{
          display:      'flex',
          gap:          8,
          alignItems:   'flex-end',
        }}
      >
        <input
          id="interrupt-input"
          type="text"
          value={message}
          onChange={(e) => setMessage((e.target as HTMLInputElement).value)}
          onKeyDown={handleKey}
          placeholder={pending ? 'Injection pending…' : 'Inject context or ask relay agent…'}
          disabled={pending}
          style={{
            flex:         1,
            background:   'hsl(var(--surface))',
            border:       '1px solid hsl(var(--border))',
            borderRadius: '7px',
            padding:      '8px 12px',
            fontSize:     12,
            color:        'hsl(var(--foreground))',
            fontFamily:   'var(--font-mono)',
            outline:      'none',
            opacity:      pending ? 0.6 : 1,
            transition:   'border-color 0.15s',
          }}
          onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = 'hsl(var(--indigo) / 0.5)'; }}
          onBlur={(e)  => { (e.target as HTMLInputElement).style.borderColor = 'hsl(var(--border))'; }}
        />

        <button
          id="interrupt-send-btn"
          onClick={handleSend}
          disabled={!message.trim() || pending}
          style={{
            padding:      '8px 16px',
            background:   !message.trim() || pending ? 'hsl(var(--raised))' : 'hsl(var(--indigo))',
            border:       'none',
            borderRadius: '7px',
            color:        !message.trim() || pending ? 'hsl(var(--muted-foreground))' : 'hsl(var(--ice))',
            fontWeight:   600,
            fontSize:     12,
            cursor:       !message.trim() || pending ? 'not-allowed' : 'pointer',
            opacity:      !message.trim() || pending ? 0.5 : 1,
            transition:   'all 0.15s',
            whiteSpace:   'nowrap',
            fontFamily:   'var(--font-sans)',
          }}
        >
          {pending ? '…' : 'Send'}
        </button>
      </div>
    </div>
  );
}
