'use client';

import { Settings, Key, Bell, Palette, ExternalLink, Crown } from 'lucide-react';

const PROVIDER_CONFIGS = [
  { name: 'OpenAI',     key: 'OPENAI_API_KEY',     placeholder: 'sk-...',     docs: 'https://platform.openai.com/api-keys',   color: '#10a37f' },
  { name: 'Anthropic',  key: 'ANTHROPIC_API_KEY',  placeholder: 'sk-ant-...', docs: 'https://console.anthropic.com/',          color: '#d97706' },
  { name: 'Google',     key: 'GOOGLE_API_KEY',     placeholder: 'AIza...',    docs: 'https://aistudio.google.com/apikey',     color: '#4285f4' },
  { name: 'OpenRouter', key: 'OPENROUTER_API_KEY', placeholder: 'sk-or-...',  docs: 'https://openrouter.ai/keys',             color: '#6366f1' },
  { name: 'Ollama',     key: 'OLLAMA_BASE_URL',    placeholder: 'http://localhost:11434', docs: 'https://ollama.com/',        color: '#059669' },
];

export default function SettingsPage() {
  return (
    <div style={{ padding: '28px 24px', maxWidth: 800 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-display)', color: 'hsl(var(--foreground))', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Settings size={20} color="hsl(var(--captain))" />
          Settings
        </h1>
        <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', marginTop: 4 }}>
          Manage API keys, preferences, and integrations
        </p>
      </div>

      {/* Captain note */}
      <div
        style={{
          background: 'hsl(var(--captain) / 0.06)',
          border: '1px solid hsl(var(--captain) / 0.2)',
          borderRadius: 12,
          padding: '14px 16px',
          marginBottom: 28,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontSize: 12,
          color: 'hsl(var(--muted-foreground))',
        }}
      >
        <Crown size={14} color="hsl(var(--captain))" style={{ flexShrink: 0 }} />
        <span>
          <strong style={{ color: 'hsl(var(--foreground))' }}>Legend</strong> uses these providers to power your anchors.
          Keys are encrypted at rest.
        </span>
      </div>

      {/* API Keys */}
      <section style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Key size={15} color="hsl(var(--captain))" />
          <h2 style={{ fontSize: 15, fontWeight: 700, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>
            Model Provider API Keys
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {PROVIDER_CONFIGS.map((provider) => (
            <div
              key={provider.key}
              style={{
                background: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: 12,
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: `${provider.color}20`,
                  border: `1px solid ${provider.color}40`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                  color: provider.color,
                  flexShrink: 0,
                }}
              >
                {provider.name.slice(0, 2).toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'hsl(var(--foreground))', marginBottom: 6 }}>
                  {provider.name}
                </div>
                <input
                  type="password"
                  placeholder={provider.placeholder}
                  readOnly
                  style={{
                    width: '100%',
                    background: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 8,
                    padding: '8px 12px',
                    fontSize: 12,
                    color: 'hsl(var(--muted-foreground))',
                    outline: 'none',
                    fontFamily: 'var(--font-mono)',
                  }}
                />
              </div>
              <a
                href={provider.docs}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 11,
                  color: 'hsl(var(--muted-foreground))',
                  textDecoration: 'none',
                  flexShrink: 0,
                }}
              >
                Docs <ExternalLink size={11} />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Appearance */}
      <section style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Palette size={15} color="hsl(var(--captain))" />
          <h2 style={{ fontSize: 15, fontWeight: 700, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>
            Appearance
          </h2>
        </div>
        <div
          style={{
            background: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: 12,
            padding: '16px',
          }}
        >
          <div style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
            Theme is set to <strong style={{ color: 'hsl(var(--foreground))' }}>Dark</strong> (Apex default).
            Light mode toggle coming in Phase 2.
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Bell size={15} color="hsl(var(--captain))" />
          <h2 style={{ fontSize: 15, fontWeight: 700, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>
            Notifications
          </h2>
        </div>
        <div
          style={{
            background: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: 12,
            padding: '16px',
          }}
        >
          <div style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
            Mission completion and error notifications coming in Phase 2.
          </div>
        </div>
      </section>

      {/* Phase note */}
      <div
        style={{
          background: 'hsl(var(--captain) / 0.05)',
          border: '1px solid hsl(var(--captain) / 0.2)',
          borderRadius: 12,
          padding: '14px 16px',
          fontSize: 12,
          color: 'hsl(var(--muted-foreground))',
          lineHeight: 1.6,
        }}
      >
        <strong style={{ color: 'hsl(var(--foreground))' }}>Phase 1:</strong> Settings are read-only for now.
        In Phase 2, API key management, user preferences, and team settings will be fully functional.
      </div>
    </div>
  );
}
