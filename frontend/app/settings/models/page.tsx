'use client';

import { useState } from 'react';
import { Plus, Trash2, Edit2, Eye, EyeOff, Wifi, WifiOff, RefreshCw } from 'lucide-react';

type Provider = 'anthropic' | 'openai' | 'openrouter' | 'ollama' | 'custom';

interface ModelConfig {
  id:          string;
  name:        string;
  provider:    Provider;
  modelString: string;
  temperature: number;
  maxTokens:   number;
  status:      'ok' | 'error' | 'unknown';
}

/* ─── Mock data ──────────────────────────────────────── */
const INITIAL_CONFIGS: ModelConfig[] = [
  { id: 'mc-1', name: 'Claude 3.5 Sonnet', provider: 'anthropic',  modelString: 'claude-3-5-sonnet-20241022', temperature: 0.7, maxTokens: 8192,  status: 'ok' },
  { id: 'mc-2', name: 'GPT-4o',            provider: 'openai',     modelString: 'gpt-4o',                    temperature: 0.7, maxTokens: 16384, status: 'ok' },
  { id: 'mc-3', name: 'Llama 3.3 70B',     provider: 'openrouter', modelString: 'meta-llama/llama-3.3-70b:free', temperature: 0.8, maxTokens: 4096, status: 'unknown' },
  { id: 'mc-4', name: 'Local Llama',       provider: 'ollama',     modelString: 'llama3.2',                  temperature: 0.5, maxTokens: 2048, status: 'error' },
];

/* ─── Provider badge ─────────────────────────────────── */
const PROVIDER_COLORS: Record<Provider, { bg: string; fg: string; label: string }> = {
  anthropic:  { bg: 'hsl(var(--indigo) / 0.12)',        fg: 'hsl(var(--indigo))',        label: 'Anthropic'   },
  openai:     { bg: 'hsl(var(--status-done) / 0.12)',   fg: 'hsl(var(--status-done))',   label: 'OpenAI'      },
  openrouter: { bg: 'hsl(var(--amber) / 0.12)',         fg: 'hsl(var(--amber))',         label: 'OpenRouter'  },
  ollama:     { bg: 'hsl(var(--teal) / 0.12)',          fg: 'hsl(var(--teal))',          label: 'Ollama'      },
  custom:     { bg: 'hsl(var(--muted-foreground) / 0.1)', fg: 'hsl(var(--muted-foreground))', label: 'Custom' },
};

function ProviderBadge({ provider }: { provider: Provider }) {
  const c = PROVIDER_COLORS[provider];
  return (
    <span
      style={{
        padding:      '2px 8px',
        borderRadius: '4px',
        background:   c.bg,
        color:        c.fg,
        fontSize:     10,
        fontWeight:   700,
        fontFamily:   'var(--font-mono)',
        border:       `1px solid ${c.fg}30`,
      }}
    >
      {c.label}
    </span>
  );
}

function StatusBadge({
  status,
  onPing,
}: {
  status: ModelConfig['status'];
  onPing?: () => void;
}) {
  const color = status === 'ok' ? 'hsl(var(--status-done))' : status === 'error' ? 'hsl(var(--red))' : 'hsl(var(--muted-foreground))';
  const Icon  = status === 'ok' ? Wifi : status === 'error' ? WifiOff : Wifi;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color, fontSize: 11, fontFamily: 'var(--font-mono)' }}>
      <Icon size={11} />
      <span>{status === 'ok' ? 'reachable' : status === 'error' ? 'unreachable' : 'not checked'}</span>
      {status === 'unknown' && onPing && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPing();
          }}
          title="Ping this model"
          style={{
            background:   'transparent',
            border:       '1px solid hsl(var(--border))',
            borderRadius: '50%',
            width:        18,
            height:       18,
            display:      'inline-flex',
            alignItems:   'center',
            justifyContent: 'center',
            cursor:       'pointer',
            color:        'hsl(var(--muted-foreground))',
            padding:      0,
            transition:   'all 0.15s',
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget;
            el.style.color = 'hsl(var(--foreground))';
            el.style.borderColor = 'hsl(var(--border-strong))';
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget;
            el.style.color = 'hsl(var(--muted-foreground))';
            el.style.borderColor = 'hsl(var(--border))';
          }}
        >
          <RefreshCw size={9} />
        </button>
      )}
    </span>
  );
}

/* ─── Add model drawer ───────────────────────────────── */
function AddModelDrawer({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (cfg: Omit<ModelConfig, 'id' | 'status'>) => void;
}) {
  const [name,        setName]        = useState('');
  const [provider,    setProvider]    = useState<Provider>('openai');
  const [modelString, setModelString] = useState('');
  const [apiKey,      setApiKey]      = useState('');
  const [showKey,     setShowKey]     = useState(false);
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens,   setMaxTokens]   = useState(4096);

  function handleSave() {
    if (!name.trim() || !modelString.trim()) return;
    onSave({ name: name.trim(), provider, modelString: modelString.trim(), temperature, maxTokens });
    onClose();
  }

  return (
    /* Backdrop */
    <div
      style={{
        position:       'fixed',
        inset:          0,
        background:     'hsl(var(--background) / 0.7)',
        backdropFilter: 'blur(4px)',
        zIndex:         100,
        display:        'flex',
        justifyContent: 'flex-end',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Drawer */}
      <div
        className="animate-slide-in-right"
        style={{
          width:         360,
          height:        '100%',
          background:    'hsl(var(--card))',
          borderLeft:    '1px solid hsl(var(--border))',
          display:       'flex',
          flexDirection: 'column',
          overflow:      'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer header */}
        <div
          style={{
            padding:      '18px 20px',
            borderBottom: '1px solid hsl(var(--border))',
            display:      'flex',
            alignItems:   'center',
            justifyContent: 'space-between',
          }}
        >
          <h2 style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'hsl(var(--foreground))' }}>
            Add Model Config
          </h2>
          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--muted-foreground))', fontSize: 18, lineHeight: 1 }}
          >
            ×
          </button>
        </div>

        {/* Drawer body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          <Field label="Display name">
            <input
              id="model-name-input"
              type="text"
              value={name}
              onChange={(e) => setName((e.target as HTMLInputElement).value)}
              placeholder="e.g. My GPT-4o"
              style={inputStyle}
            />
          </Field>

          <Field label="Provider">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {(Object.keys(PROVIDER_COLORS) as Provider[]).map((p) => {
                const c = PROVIDER_COLORS[p];
                const isSelected = provider === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setProvider(p)}
                    style={{
                      padding:      '4px 10px',
                      borderRadius: '6px',
                      background:   isSelected ? c.bg : 'hsl(var(--surface))',
                      color:        isSelected ? c.fg : 'hsl(var(--muted-foreground))',
                      border:       `1.5px solid ${isSelected ? c.fg : 'hsl(var(--border))'}`,
                      fontSize:     11,
                      fontWeight:   700,
                      fontFamily:   'var(--font-mono)',
                      cursor:       'pointer',
                      transition:   'all 0.15s',
                      boxShadow:    isSelected ? `0 0 8px ${c.fg}30` : 'none',
                    }}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </Field>

          <Field label="Model string">
            <input
              id="model-string-input"
              type="text"
              value={modelString}
              onChange={(e) => setModelString((e.target as HTMLInputElement).value)}
              placeholder={provider === 'ollama' ? 'llama3.2' : provider === 'openai' ? 'gpt-4o' : 'model-name'}
              style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
            />
          </Field>

          <Field label="API key">
            <div style={{ position: 'relative' }}>
              <input
                id="model-api-key-input"
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey((e.target as HTMLInputElement).value)}
                placeholder="sk-…"
                style={{ ...inputStyle, paddingRight: 36, fontFamily: 'var(--font-mono)' }}
              />
              <button
                onClick={() => setShowKey((v) => !v)}
                style={{
                  position:   'absolute',
                  right:      10,
                  top:        '50%',
                  transform:  'translateY(-50%)',
                  background: 'transparent',
                  border:     'none',
                  cursor:     'pointer',
                  color:      'hsl(var(--muted-foreground))',
                  display:    'flex',
                }}
              >
                {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </Field>

          <Field label={`Temperature — ${temperature.toFixed(1)}`}>
            <input
              id="model-temperature-slider"
              type="range"
              min={0} max={2} step={0.1}
              value={temperature}
              onChange={(e) => setTemperature(parseFloat((e.target as HTMLInputElement).value))}
              style={{ width: '100%', accentColor: 'hsl(var(--primary))' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}>
              <span>0.0</span><span>2.0</span>
            </div>
          </Field>

          <Field label="Max tokens">
            <input
              id="model-max-tokens-input"
              type="number"
              value={maxTokens}
              onChange={(e) => setMaxTokens(parseInt((e.target as HTMLInputElement).value) || 4096)}
              min={256} max={200000}
              style={inputStyle}
            />
          </Field>
        </div>

        {/* Drawer footer */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid hsl(var(--border))', display: 'flex', gap: 8 }}>
          <button
            onClick={onClose}
            style={{
              flex:         1,
              padding:      '10px',
              background:   'hsl(var(--raised))',
              border:       '1px solid hsl(var(--border))',
              borderRadius: '8px',
              color:        'hsl(var(--muted-foreground))',
              fontSize:     12,
              fontWeight:   500,
              cursor:       'pointer',
            }}
          >
            Cancel
          </button>
          <button
            id="model-save-btn"
            onClick={handleSave}
            disabled={!name.trim() || !modelString.trim()}
            style={{
              flex:         2,
              padding:      '10px',
              background:   name.trim() && modelString.trim() ? 'hsl(var(--primary))' : 'hsl(var(--raised))',
              border:       'none',
              borderRadius: '8px',
              color:        name.trim() && modelString.trim() ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
              fontSize:     12,
              fontWeight:   700,
              cursor:       name.trim() && modelString.trim() ? 'pointer' : 'not-allowed',
              opacity:      name.trim() && modelString.trim() ? 1 : 0.5,
              transition:   'all 0.15s',
            }}
          >
            Save Model
          </button>
        </div>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width:        '100%',
  background:   'hsl(var(--surface))',
  border:       '1px solid hsl(var(--border))',
  borderRadius: '7px',
  padding:      '8px 12px',
  color:        'hsl(var(--foreground))',
  fontSize:     12,
  outline:      'none',
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: 11, color: 'hsl(var(--muted-foreground))', marginBottom: 6, fontWeight: 600 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

/* ─── Page ────────────────────────────────────────────── */
export default function ModelsPage() {
  const [configs,     setConfigs]     = useState<ModelConfig[]>(INITIAL_CONFIGS);
  const [drawerOpen,  setDrawerOpen]  = useState(false);

  function pingAll() {
    setConfigs((prev) => prev.map((c) => ({ ...c, status: 'ok' as const })));
  }

  function pingSingle(id: string) {
    setConfigs((prev) => prev.map((c) => c.id === id ? { ...c, status: 'ok' as const } : c));
  }

  function addConfig(cfg: Omit<ModelConfig, 'id' | 'status'>) {
    setConfigs((prev) => [
      ...prev,
      { ...cfg, id: `mc-${Date.now()}`, status: 'unknown' },
    ]);
  }

  function deleteConfig(id: string) {
    setConfigs((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div style={{ padding: '28px 24px', maxWidth: 900 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 24, gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, fontFamily: 'var(--font-display)', color: 'hsl(var(--foreground))', letterSpacing: '-0.02em', marginBottom: 4 }}>
            Model Config
          </h1>
          <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
            Manage AI model backends for your agents.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            id="ping-all-models-btn"
            onClick={pingAll}
            style={{
              display:      'flex',
              alignItems:   'center',
              gap:          5,
              padding:      '7px 14px',
              background:   'transparent',
              border:       '1px solid hsl(var(--border-strong))',
              borderRadius: '8px',
              color:        'hsl(var(--muted-foreground))',
              fontWeight:   500,
              fontSize:     12,
              cursor:       'pointer',
              transition:   'all 0.15s',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget;
              el.style.color = 'hsl(var(--foreground))';
              el.style.borderColor = 'hsl(var(--foreground) / 0.4)';
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget;
              el.style.color = 'hsl(var(--muted-foreground))';
              el.style.borderColor = 'hsl(var(--border-strong))';
            }}
          >
            <RefreshCw size={12} /> Ping All
          </button>
          <button
            id="add-model-btn"
            onClick={() => setDrawerOpen(true)}
            style={{
              display:      'flex',
              alignItems:   'center',
              gap:          5,
              padding:      '8px 16px',
              background:   'hsl(var(--primary))',
              border:       'none',
              borderRadius: '8px',
              color:        'hsl(var(--primary-foreground))',
              fontWeight:   700,
              fontSize:     12,
              cursor:       'pointer',
              transition:   'opacity 0.15s',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.88'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
          >
            <Plus size={13} /> Add Model
          </button>
        </div>
      </div>

      {/* Table */}
      <div
        style={{
          background:   'hsl(var(--card))',
          border:       '1px solid hsl(var(--border))',
          borderRadius: '10px',
          overflow:     'hidden',
        }}
      >
        {/* Table header */}
        <div
          style={{
            display:      'grid',
            gridTemplateColumns: '1fr 120px 200px 100px 110px 80px',
            gap:          0,
            padding:      '10px 16px',
            borderBottom: '1px solid hsl(var(--border))',
            fontSize:     10,
            fontWeight:   700,
            letterSpacing: '0.08em',
            color:        'hsl(var(--muted-foreground))',
            textTransform: 'uppercase',
            fontFamily:   'var(--font-mono)',
          }}
        >
          <span>Name</span>
          <span>Provider</span>
          <span>Model</span>
          <span>Temp</span>
          <span>Status</span>
          <span style={{ textAlign: 'right' }}>Actions</span>
        </div>

        {/* Rows */}
        {configs.map((cfg, i) => (
          <div
            key={cfg.id}
            style={{
              display:      'grid',
              gridTemplateColumns: '1fr 120px 200px 100px 110px 80px',
              gap:          0,
              padding:      '12px 16px',
              borderBottom: i < configs.length - 1 ? '1px solid hsl(var(--border-subtle))' : 'none',
              alignItems:   'center',
              transition:   'background 0.12s',
              borderLeft:   cfg.status === 'error' ? '2px solid hsl(var(--red))' : '2px solid transparent',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'hsl(var(--raised))'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
          >
            <span style={{ fontSize: 12, fontWeight: 600, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>
              {cfg.name}
            </span>
            <span><ProviderBadge provider={cfg.provider} /></span>
            <span
              style={{
                fontSize:   11,
                fontFamily: 'var(--font-mono)',
                color:      'hsl(var(--teal))',
                overflow:   'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {cfg.modelString}
            </span>
            <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'hsl(var(--muted-foreground))' }}>
              {cfg.temperature}
            </span>
            <span><StatusBadge status={cfg.status} onPing={() => pingSingle(cfg.id)} /></span>
            <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
              <button
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--muted-foreground))', padding: '4px', borderRadius: '4px', display: 'flex' }}
                title="Edit"
              >
                <Edit2 size={13} />
              </button>
              <button
                onClick={() => deleteConfig(cfg.id)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--muted-foreground))', padding: '4px', borderRadius: '4px', display: 'flex' }}
                title="Delete"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}

        {configs.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center', fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
            No model configs yet. Add one to get started.
          </div>
        )}
      </div>

      {/* Drawer */}
      {drawerOpen && (
        <AddModelDrawer
          onClose={() => setDrawerOpen(false)}
          onSave={addConfig}
        />
      )}
    </div>
  );
}
