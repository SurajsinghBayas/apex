import type { Metadata } from 'next';
import { PageHeader } from '@/components/shared/PageHeader';
import { Eye, EyeOff, Plus, Trash2, User, Key } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Settings — Apex',
  description: 'Model configurations and account settings',
};

// Mock data — replace with API calls
const MOCK_CONFIGS = [
  { id: 'cfg-1', name: 'GPT-4o (OpenAI)',         provider: 'openai',    model: 'gpt-4o'                         },
  { id: 'cfg-2', name: 'Llama 3.3 70B (Free)',     provider: 'openrouter', model: 'meta-llama/llama-3.3-70b:free' },
  { id: 'cfg-3', name: 'Claude 3.5 Sonnet',        provider: 'anthropic', model: 'claude-3-5-sonnet-20241022'     },
];

// Settings — frontend.md §4.6
export default function SettingsPage() {
  return (
    <div style={{ padding: '28px 28px 60px', maxWidth: 760 }}>
      <PageHeader
        title="Settings"
        subtitle="Model configurations and account"
      />

      {/* ── Section 1: Model Configs ── */}
      <section style={{ marginBottom: 48 }}>
        <div
          style={{
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'space-between',
            marginBottom:   16,
          }}
        >
          <h2
            style={{
              fontSize:   15,
              fontWeight: 600,
              color:      'hsl(var(--foreground))',
              fontFamily: 'var(--font-display)',
            }}
          >
            AI model settings
          </h2>
          <button
            style={{
              display:      'flex',
              alignItems:   'center',
              gap:          5,
              padding:      '6px 14px',
              background:   'hsl(var(--primary))',
              border:       'none',
              borderRadius: '6px',
              color:        'hsl(var(--primary-foreground))',
              fontWeight:   600,
              fontSize:     12,
              cursor:       'pointer',
            }}
          >
            <Plus size={13} /> Add config
          </button>
        </div>

        {/* Configs table */}
        <div
          style={{
            border:       '1px solid hsl(var(--border))',
            borderRadius: '10px',
            overflow:     'hidden',
            background:   'hsl(var(--card))',
          }}
        >
          {/* Table header */}
          <div
            style={{
              display:             'grid',
              gridTemplateColumns: '1fr 1fr 1fr auto',
              padding:             '10px 16px',
              borderBottom:        '1px solid hsl(var(--border))',
              gap:                 16,
            }}
          >
            {['Name', 'Provider', 'Model', ''].map((h, i) => (
              <span
                key={i}
                style={{
                  fontSize:      10,
                  fontWeight:    600,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color:         'hsl(var(--muted-foreground))',
                }}
              >
                {h}
              </span>
            ))}
          </div>

          {/* Rows */}
          {MOCK_CONFIGS.map((cfg, i) => (
            <div
              key={cfg.id}
              style={{
                display:             'grid',
                gridTemplateColumns: '1fr 1fr 1fr auto',
                padding:             '12px 16px',
                borderBottom:        i < MOCK_CONFIGS.length - 1 ? '1px solid hsl(var(--border-subtle))' : 'none',
                gap:                 16,
                alignItems:          'center',
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 500, color: 'hsl(var(--foreground))' }}>
                {cfg.name}
              </span>
              <span style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', textTransform: 'capitalize' }}>
                {cfg.provider}
              </span>
              <span
                style={{
                  fontSize:   11,
                  fontFamily: 'var(--font-mono)',
                  color:      'hsl(var(--muted-foreground))',
                }}
              >
                {cfg.model}
              </span>
              <button
                style={{
                  background:   'transparent',
                  border:       'none',
                  cursor:       'pointer',
                  color:        'hsl(var(--muted-foreground))',
                  padding:      '4px',
                  borderRadius: '4px',
                  display:      'flex',
                }}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>

        {/* API Key field (masked) */}
        <div style={{ marginTop: 20 }}>
          <label
            style={{
              display:     'block',
              fontSize:    12,
              fontWeight:  500,
              color:       'hsl(var(--muted-foreground))',
              marginBottom: 6,
            }}
          >
            <Key size={12} style={{ display: 'inline', marginRight: 4 }} />
            API Key (masked)
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="password"
              defaultValue="sk-proj-xxxxxxxxxxxxxxxxxxxx"
              readOnly
              style={{
                flex:         1,
                padding:      '10px 14px',
                background:   'hsl(var(--surface))',
                border:       '1px solid hsl(var(--border))',
                borderRadius: '6px',
                color:        'hsl(var(--muted-foreground))',
                fontSize:     13,
                fontFamily:   'var(--font-mono)',
                outline:      'none',
              }}
            />
            <button
              style={{
                padding:      '10px 14px',
                background:   'hsl(var(--surface))',
                border:       '1px solid hsl(var(--border))',
                borderRadius: '6px',
                cursor:       'pointer',
                color:        'hsl(var(--muted-foreground))',
                display:      'flex',
                alignItems:   'center',
              }}
            >
              <Eye size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* ── Section 2: Account ── */}
      <section>
        <h2
          style={{
            fontSize:    15,
            fontWeight:  600,
            color:       'hsl(var(--foreground))',
            fontFamily:  'var(--font-display)',
            marginBottom: 16,
            display:     'flex',
            alignItems:  'center',
            gap:         8,
          }}
        >
          <User size={14} /> Account
        </h2>

        <div
          style={{
            border:       '1px solid hsl(var(--border))',
            borderRadius: '10px',
            background:   'hsl(var(--card))',
            overflow:     'hidden',
          }}
        >
          {/* Email row */}
          <div style={{ padding: '16px', borderBottom: '1px solid hsl(var(--border-subtle))' }}>
            <label style={{ fontSize: 11, fontWeight: 500, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: 6 }}>
              Email address
            </label>
            <input
              type="email"
              defaultValue="user@example.com"
              style={{
                width:        '100%',
                padding:      '10px 14px',
                background:   'hsl(var(--surface))',
                border:       '1px solid hsl(var(--border))',
                borderRadius: '6px',
                color:        'hsl(var(--foreground))',
                fontSize:     13,
                outline:      'none',
              }}
            />
          </div>

          {/* Change password row */}
          <div style={{ padding: '16px', borderBottom: '1px solid hsl(var(--border-subtle))' }}>
            <label style={{ fontSize: 11, fontWeight: 500, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: 6 }}>
              Password
            </label>
            <button
              style={{
                padding:      '8px 16px',
                background:   'hsl(var(--raised))',
                border:       '1px solid hsl(var(--border))',
                borderRadius: '6px',
                color:        'hsl(var(--foreground))',
                fontSize:     12,
                fontWeight:   500,
                cursor:       'pointer',
              }}
            >
              Change password
            </button>
          </div>

          {/* Danger zone */}
          <div style={{ padding: '16px', background: 'hsl(var(--status-error) / 0.04)' }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: 'hsl(var(--status-error))', marginBottom: 8 }}>
              Danger zone
            </p>
            <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', marginBottom: 12 }}>
              Permanently delete your account and all associated data. This cannot be undone.
            </p>
            <button
              style={{
                padding:      '8px 16px',
                background:   'transparent',
                border:       '1px solid hsl(var(--status-error) / 0.4)',
                borderRadius: '6px',
                color:        'hsl(var(--status-error))',
                fontSize:     12,
                fontWeight:   600,
                cursor:       'pointer',
              }}
            >
              Delete account
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
