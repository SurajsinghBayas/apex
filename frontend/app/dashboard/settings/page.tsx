import type { Metadata } from 'next';
import { Settings, Key, Bell, Palette, ExternalLink } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Settings — Apex',
  description: 'Configure Apex settings and API keys',
};

const PROVIDER_CONFIGS = [
  { name: 'OpenAI',      key: 'OPENAI_API_KEY',      placeholder: 'sk-...',     docs: 'https://platform.openai.com/api-keys',     color: '#10a37f' },
  { name: 'Anthropic',   key: 'ANTHROPIC_API_KEY',   placeholder: 'sk-ant-...', docs: 'https://console.anthropic.com/',            color: '#d97706' },
  { name: 'Google',      key: 'GOOGLE_API_KEY',      placeholder: 'AIza...',    docs: 'https://aistudio.google.com/apikey',       color: '#4285f4' },
  { name: 'OpenRouter',  key: 'OPENROUTER_API_KEY',  placeholder: 'sk-or-...',  docs: 'https://openrouter.ai/keys',               color: '#6366f1' },
  { name: 'Ollama',      key: 'OLLAMA_BASE_URL',     placeholder: 'http://localhost:11434', docs: 'https://ollama.com/',          color: '#059669' },
];

export default function SettingsPage() {
  return (
    <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 28, maxWidth: 800 }}>

      {/* Header */}
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: 'white', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Settings size={22} color="hsl(261,80%,70%)" />
          Settings
        </h1>
        <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))', marginTop: 3 }}>
          Manage API keys, preferences, and integrations
        </p>
      </div>

      {/* API Keys section */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Key size={16} color="hsl(261,80%,65%)" />
          <h2 style={{ fontSize: 15, fontWeight: 700, color: 'white' }}>Model Provider API Keys</h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {PROVIDER_CONFIGS.map((provider) => (
            <div
              key={provider.key}
              style={{
                background:   'hsl(var(--card))',
                border:       '1px solid hsl(var(--border))',
                borderRadius: '12px',
                padding:      '14px 16px',
                display:      'flex',
                alignItems:   'center',
                gap:          14,
              }}
            >
              <div
                style={{
                  width:        36,
                  height:       36,
                  borderRadius: '8px',
                  background:   `${provider.color}20`,
                  border:       `1px solid ${provider.color}40`,
                  display:      'flex',
                  alignItems:   'center',
                  justifyContent: 'center',
                  fontSize:     12,
                  fontWeight:   700,
                  color:        provider.color,
                  flexShrink:   0,
                }}
              >
                {provider.name.slice(0, 2).toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'white', marginBottom: 6 }}>
                  {provider.name}
                </div>
                <input
                  type="password"
                  placeholder={provider.placeholder}
                  readOnly
                  style={{
                    width:        '100%',
                    background:   'hsl(var(--background))',
                    border:       '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    padding:      '8px 12px',
                    fontSize:     12,
                    color:        'hsl(var(--muted-foreground))',
                    outline:      'none',
                    fontFamily:   'monospace',
                  }}
                />
              </div>
              <a
                href={provider.docs}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display:    'flex',
                  alignItems: 'center',
                  gap:        4,
                  fontSize:   11,
                  color:      'hsl(var(--muted-foreground))',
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
      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Palette size={16} color="hsl(261,80%,65%)" />
          <h2 style={{ fontSize: 15, fontWeight: 700, color: 'white' }}>Appearance</h2>
        </div>
        <div
          style={{
            background:   'hsl(var(--card))',
            border:       '1px solid hsl(var(--border))',
            borderRadius: '12px',
            padding:      '16px',
          }}
        >
          <div style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
            Theme is set to <strong style={{ color: 'white' }}>Dark</strong> (Apex default).
            Light mode toggle coming in Phase 2.
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Bell size={16} color="hsl(261,80%,65%)" />
          <h2 style={{ fontSize: 15, fontWeight: 700, color: 'white' }}>Notifications</h2>
        </div>
        <div
          style={{
            background:   'hsl(var(--card))',
            border:       '1px solid hsl(var(--border))',
            borderRadius: '12px',
            padding:      '16px',
          }}
        >
          <div style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
            Session completion and error notifications coming in Phase 2.
          </div>
        </div>
      </section>

      {/* Phase note */}
      <div
        style={{
          background:   'hsl(261,80%,10%)',
          border:       '1px solid hsl(261,80%,30% / 0.4)',
          borderRadius: '12px',
          padding:      '16px 20px',
          fontSize:     13,
          color:        'hsl(261,60%,70%)',
          lineHeight:   1.6,
        }}
      >
        <strong style={{ color: 'white' }}>Phase 1:</strong> Settings are read-only for now.
        In Phase 2, API key management, user preferences, and team settings will be fully functional.
      </div>
    </div>
  );
}
