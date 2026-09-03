'use client';

import { Settings, Key, Bell, Palette, ExternalLink, Sun, Moon } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';

const PROVIDER_CONFIGS = [
  { name: 'OpenAI',      key: 'OPENAI_API_KEY',      placeholder: 'sk-...',     docs: 'https://platform.openai.com/api-keys',     color: '#10a37f' },
  { name: 'Anthropic',   key: 'ANTHROPIC_API_KEY',   placeholder: 'sk-ant-...', docs: 'https://console.anthropic.com/',            color: '#d97706' },
  { name: 'Google',      key: 'GOOGLE_API_KEY',      placeholder: 'AIza...',    docs: 'https://aistudio.google.com/apikey',       color: '#4285f4' },
  { name: 'OpenRouter',  key: 'OPENROUTER_API_KEY',  placeholder: 'sk-or-...',  docs: 'https://openrouter.ai/keys',               color: '#6366f1' },
  { name: 'Ollama',      key: 'OLLAMA_BASE_URL',     placeholder: 'http://localhost:11434', docs: 'https://ollama.com/',          color: '#059669' },
];

export default function SettingsPage() {
  const theme    = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);

  return (
    <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 28, maxWidth: 800 }}>

      {/* Header */}
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: 'hsl(var(--foreground))', display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-display)' }}>
          <Settings size={22} color="hsl(var(--indigo))" />
          Settings
        </h1>
        <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))', marginTop: 3 }}>
          Manage API keys, preferences, and workspace appearance
        </p>
      </div>

      {/* API Keys section */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Key size={16} color="hsl(var(--indigo))" />
          <h2 style={{ fontSize: 15, fontWeight: 700, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>Model Provider API Keys</h2>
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
                  width:        8,
                  height:       8,
                  borderRadius: '50%',
                  background:   provider.color,
                  flexShrink:   0,
                }}
              />
              <div style={{ width: 100, fontWeight: 600, fontSize: 13, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>
                {provider.name}
              </div>
              <div style={{ flex: 1 }}>
                <input
                  type="password"
                  placeholder={provider.placeholder}
                  readOnly
                  style={{
                    width:        '100%',
                    background:   'hsl(var(--surface))',
                    border:       '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    padding:      '7px 12px',
                    fontSize:     12,
                    color:        'hsl(var(--muted-foreground))',
                    fontFamily:   'var(--font-mono)',
                    outline:      'none',
                  }}
                />
              </div>
              <a
                href={provider.docs}
                target="_blank"
                rel="noreferrer"
                style={{
                  color:          'hsl(var(--indigo))',
                  fontSize:       12,
                  display:        'flex',
                  alignItems:     'center',
                  gap:            4,
                  textDecoration: 'none',
                  whiteSpace:     'nowrap',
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
          <Palette size={16} color="hsl(var(--indigo))" />
          <h2 style={{ fontSize: 15, fontWeight: 700, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>Appearance</h2>
        </div>
        <div
          style={{
            background:   'hsl(var(--card))',
            border:       '1px solid hsl(var(--border))',
            borderRadius: '12px',
            padding:      '20px',
            display:      'flex',
            flexDirection:'column',
            gap:          14,
          }}
        >
          <div style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
            Choose how Apex looks to you. Select a theme or switch anytime from the top bar.
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button
              onClick={() => setTheme('dark')}
              style={{
                flex:           1,
                maxWidth:       220,
                display:        'flex',
                alignItems:     'center',
                gap:            10,
                padding:        '12px 16px',
                background:     theme === 'dark' ? 'hsl(var(--primary) / 0.12)' : 'hsl(var(--surface))',
                border:         `1.5px solid ${theme === 'dark' ? 'hsl(var(--primary))' : 'hsl(var(--border))'}`,
                borderRadius:   '10px',
                color:          theme === 'dark' ? 'hsl(var(--primary))' : 'hsl(var(--foreground))',
                boxShadow:      theme === 'dark' ? '0 0 16px hsl(var(--primary) / 0.15)' : 'none',
                cursor:         'pointer',
                fontFamily:     'var(--font-display)',
                fontWeight:     600,
                fontSize:       13,
                transition:     'all 0.15s ease',
              }}
            >
              <Moon size={16} color={theme === 'dark' ? 'hsl(var(--primary))' : 'currentColor'} />
              <span>Ice Frost Dark</span>
            </button>

            <button
              onClick={() => setTheme('light')}
              style={{
                flex:           1,
                maxWidth:       220,
                display:        'flex',
                alignItems:     'center',
                gap:            10,
                padding:        '12px 16px',
                background:     theme === 'light' ? 'hsl(var(--primary) / 0.12)' : 'hsl(var(--surface))',
                border:         `1.5px solid ${theme === 'light' ? 'hsl(var(--primary))' : 'hsl(var(--border))'}`,
                borderRadius:   '10px',
                color:          theme === 'light' ? 'hsl(var(--primary))' : 'hsl(var(--foreground))',
                boxShadow:      theme === 'light' ? '0 0 16px hsl(var(--primary) / 0.15)' : 'none',
                cursor:         'pointer',
                fontFamily:     'var(--font-display)',
                fontWeight:     600,
                fontSize:       13,
                transition:     'all 0.15s ease',
              }}
            >
              <Sun size={16} color={theme === 'light' ? 'hsl(var(--primary))' : 'currentColor'} />
              <span>Ice Frost Light</span>
            </button>
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Bell size={16} color="hsl(var(--indigo))" />
          <h2 style={{ fontSize: 15, fontWeight: 700, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>Notifications</h2>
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
          borderLeft:   '3px solid hsl(var(--indigo))',
          background:   'rgba(108, 99, 255, 0.06)',
          borderRadius: '0 8px 8px 0',
          padding:      '12px 16px',
          fontSize:     13,
          color:        'hsl(var(--muted-foreground))',
          lineHeight:   1.6,
        }}
      >
        <strong style={{ color: 'hsl(var(--foreground))' }}>Phase 1:</strong> Settings are read-only for now.
        In Phase 2, API key management, user preferences, and team settings will be fully functional.
      </div>
    </div>
  );
}
