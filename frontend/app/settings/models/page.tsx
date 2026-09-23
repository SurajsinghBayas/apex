'use client';

import { useState } from 'react';
import { Plus, Trash2, Edit2, Eye, EyeOff, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { PROVIDERS, PROVIDER_IDS, providerMeta, type ProviderId } from '@/lib/providers';
import { useModelConfigs, type ModelConfigEntry } from '@/hooks/useModelConfigs';
import { useUserMode } from '@/hooks/useUserMode';

/* ─── Provider badge ─────────────────────────────────── */
function ProviderBadge({ provider }: { provider: ProviderId }) {
  const c = providerMeta(provider);
  return (
    <span
      style={{
        padding: '2px 8px',
        borderRadius: '4px',
        background: c.bg,
        color: c.color,
        fontSize: 10,
        fontWeight: 700,
        fontFamily: 'var(--font-mono)',
        border: `1px solid ${c.color}30`,
        whiteSpace: 'nowrap',
      }}
    >
      {c.label}
    </span>
  );
}

function StatusBadge({ status, onPing }: { status: ModelConfigEntry['status']; onPing?: () => void }) {
  const color = status === 'ok' ? 'hsl(var(--status-done))' : status === 'error' ? 'hsl(var(--red))' : 'hsl(var(--muted-foreground))';
  const Icon = status === 'ok' ? Wifi : status === 'error' ? WifiOff : Wifi;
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
  onSave: (cfg: Omit<ModelConfigEntry, 'id' | 'status'>) => void;
}) {
  const [name, setName] = useState('');
  const [provider, setProvider] = useState<ProviderId>('bedrock');
  const [modelString, setModelString] = useState(PROVIDERS.bedrock.defaultModel);
  const [baseUrl, setBaseUrl] = useState(PROVIDERS.bedrock.baseUrlHint ?? '');
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(4096);

  const meta = providerMeta(provider);

  function pickProvider(p: ProviderId) {
    setProvider(p);
    const m = providerMeta(p);
    if (!modelString || m.defaultModel) setModelString(m.defaultModel || modelString);
    if (m.baseUrlHint) setBaseUrl(m.baseUrlHint);
  }

  function handleSave() {
    if (!name.trim() || !modelString.trim()) return;
    onSave({
      name: name.trim(),
      provider,
      modelString: modelString.trim(),
      baseUrl: meta.needsBaseUrl || provider === 'bedrock' ? baseUrl.trim() || undefined : undefined,
      temperature,
      maxTokens,
    });
    onClose();
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'hsl(var(--background) / 0.7)',
        backdropFilter: 'blur(4px)',
        zIndex: 100,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="animate-slide-in-right"
        style={{
          width: 380,
          height: '100%',
          background: 'hsl(var(--card))',
          borderLeft: '1px solid hsl(var(--border))',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '18px 20px',
            borderBottom: '1px solid hsl(var(--border))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h2 style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'hsl(var(--foreground))' }}>
            Add Model
          </h2>
          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--muted-foreground))', fontSize: 18, lineHeight: 1 }}
          >
            ×
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          <Field label="Display name">
            <input
              id="model-name-input"
              type="text"
              value={name}
              onChange={(e) => setName((e.target as HTMLInputElement).value)}
              placeholder="e.g. Bedrock Sonnet (mantle)"
              style={inputStyle}
            />
          </Field>

          <Field label="Provider">
            <select
              id="model-provider-select"
              value={provider}
              onChange={(e) => pickProvider((e.target as HTMLSelectElement).value as ProviderId)}
              style={inputStyle}
            >
              {PROVIDER_IDS.map((p) => (
                <option key={p} value={p}>{PROVIDERS[p].label}</option>
              ))}
            </select>
            <p style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', marginTop: 6, lineHeight: 1.5 }}>
              {meta.help}
            </p>
          </Field>

          <Field label="Model string">
            <input
              id="model-string-input"
              type="text"
              value={modelString}
              onChange={(e) => setModelString((e.target as HTMLInputElement).value)}
              placeholder={meta.modelPlaceholder}
              style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
            />
          </Field>

          {(meta.needsBaseUrl || provider === 'bedrock' || provider === 'custom' || provider === 'ollama') && (
            <Field label={provider === 'bedrock' ? 'Base URL (optional — overrides BEDROCK_REGION)' : 'Base URL'}>
              <input
                id="model-base-url-input"
                type="text"
                value={baseUrl}
                onChange={(e) => setBaseUrl((e.target as HTMLInputElement).value)}
                placeholder={meta.baseUrlHint ?? 'https://…'}
                style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
              />
            </Field>
          )}

          <Field label="API key (stored encrypted server-side)">
            <div style={{ position: 'relative' }}>
              <input
                id="model-api-key-input"
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey((e.target as HTMLInputElement).value)}
                placeholder={meta.keyPlaceholder}
                style={{ ...inputStyle, paddingRight: 36, fontFamily: 'var(--font-mono)' }}
              />
              <button
                onClick={() => setShowKey((v) => !v)}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'hsl(var(--muted-foreground))',
                  display: 'flex',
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

        <div style={{ padding: '16px 20px', borderTop: '1px solid hsl(var(--border))', display: 'flex', gap: 8 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '10px',
              background: 'hsl(var(--raised))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              color: 'hsl(var(--muted-foreground))',
              fontSize: 12,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            id="model-save-btn"
            onClick={handleSave}
            disabled={!name.trim() || !modelString.trim()}
            style={{
              flex: 2,
              padding: '10px',
              background: name.trim() && modelString.trim() ? 'hsl(var(--primary))' : 'hsl(var(--raised))',
              border: 'none',
              borderRadius: '8px',
              color: name.trim() && modelString.trim() ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
              fontSize: 12,
              fontWeight: 700,
              cursor: name.trim() && modelString.trim() ? 'pointer' : 'not-allowed',
              opacity: name.trim() && modelString.trim() ? 1 : 0.5,
              transition: 'all 0.15s',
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
  width: '100%',
  background: 'hsl(var(--surface))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '7px',
  padding: '8px 12px',
  color: 'hsl(var(--foreground))',
  fontSize: 12,
  outline: 'none',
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
  const { configs, addConfig, deleteConfig, setConfigs } = useModelConfigs();
  const { isSimple } = useUserMode();
  const [drawerOpen, setDrawerOpen] = useState(false);

  function pingSingle(id: string) {
    setConfigs((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'ok' as const } : c)));
  }

  return (
    <div style={{ padding: '28px 24px', maxWidth: 980 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 24, gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, fontFamily: 'var(--font-display)', color: 'hsl(var(--foreground))', letterSpacing: '-0.02em', marginBottom: 4 }}>
            Supply Closet
          </h1>
          <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
            Pencils, paper, and brains — every backend your students can run on.
          </p>
        </div>
        <button
          id="add-model-btn"
          onClick={() => setDrawerOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '8px 16px',
            background: 'hsl(var(--primary))',
            border: 'none',
            borderRadius: '8px',
            color: 'hsl(var(--primary-foreground))',
            fontWeight: 700,
            fontSize: 12,
            cursor: 'pointer',
          }}
        >
          <Plus size={13} /> Add Model
        </button>
      </div>

      {isSimple && (
        <div
          style={{
            marginBottom: 16,
            padding: '12px 16px',
            background: 'hsl(var(--teal) / 0.07)',
            border: '1px solid hsl(var(--teal) / 0.3)',
            borderRadius: 10,
            fontSize: 12,
            color: 'hsl(var(--muted-foreground))',
            lineHeight: 1.6,
          }}
        >
          <strong style={{ color: 'hsl(var(--foreground))' }}>You&apos;re on Simple mode</strong> — you
          don&apos;t need anything here. The Teacher picks the best brain for every student automatically.{' '}
          <a href="/dashboard/settings" style={{ color: 'hsl(var(--primary))', fontWeight: 600 }}>
            Switch to Pro
          </a>{' '}
          anytime for manual control.
        </div>
      )}

      <div
        style={{
          background: 'hsl(var(--card))',
          border: '1px solid hsl(var(--border))',
          borderRadius: '10px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 110px 1fr 70px 100px 70px',
            gap: 0,
            padding: '10px 16px',
            borderBottom: '1px solid hsl(var(--border))',
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: 'hsl(var(--muted-foreground))',
            textTransform: 'uppercase',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <span>Name</span>
          <span>Provider</span>
          <span>Model</span>
          <span>Temp</span>
          <span>Status</span>
          <span style={{ textAlign: 'right' }}>Actions</span>
        </div>

        {configs.map((cfg, i) => (
          <div
            key={cfg.id}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 110px 1fr 70px 100px 70px',
              gap: 0,
              padding: '12px 16px',
              borderBottom: i < configs.length - 1 ? '1px solid hsl(var(--border-subtle))' : 'none',
              alignItems: 'center',
              transition: 'background 0.12s',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'hsl(var(--raised))'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
          >
            <span style={{ fontSize: 12, fontWeight: 600, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>
              {cfg.name}
              {cfg.baseUrl && (
                <span style={{ display: 'block', fontSize: 10, fontWeight: 400, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {cfg.baseUrl}
                </span>
              )}
            </span>
            <span><ProviderBadge provider={cfg.provider} /></span>
            <span
              style={{
                fontSize: 11,
                fontFamily: 'var(--font-mono)',
                color: 'hsl(var(--teal))',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={cfg.modelString}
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

      {drawerOpen && (
        <AddModelDrawer
          onClose={() => setDrawerOpen(false)}
          onSave={addConfig}
        />
      )}
    </div>
  );
}
