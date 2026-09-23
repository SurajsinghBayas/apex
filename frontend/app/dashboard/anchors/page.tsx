'use client';

import { useState } from 'react';
import { Users, Plus, MessageSquare, X } from 'lucide-react';
import { PROVIDERS, PROVIDER_IDS, providerMeta, type ProviderId } from '@/lib/providers';
import { useModelConfigs } from '@/hooks/useModelConfigs';
import { useUserMode } from '@/hooks/useUserMode';

interface AnchorDef {
  id: string;
  name: string;
  role: string;
  desc: string;
  provider: ProviderId;
  model: string;
  modelConfigId?: string;
  color: string;
}

const INITIAL_ANCHORS: AnchorDef[] = [
  { id: 'a-1', name: 'Researcher', role: 'researcher', desc: 'Finds and summarizes information from multiple sources.', provider: 'bedrock', model: PROVIDERS.bedrock.defaultModel, color: PROVIDERS.bedrock.color },
  { id: 'a-2', name: 'Writer', role: 'writer', desc: 'Crafts clear, engaging written content.', provider: 'anthropic', model: PROVIDERS.anthropic.defaultModel, color: PROVIDERS.anthropic.color },
  { id: 'a-3', name: 'Coder', role: 'coder', desc: 'Writes, reviews, and debugs code.', provider: 'openai', model: PROVIDERS.openai.defaultModel, color: PROVIDERS.openai.color },
  { id: 'a-4', name: 'Reviewer', role: 'critic', desc: 'Reviews architecture, security, and code quality.', provider: 'bedrock', model: PROVIDERS.bedrock.defaultModel, color: PROVIDERS.bedrock.color },
];

function ProviderBadge({ provider }: { provider: ProviderId }) {
  const m = providerMeta(provider);
  return (
    <span
      style={{
        padding: '2px 8px',
        borderRadius: 4,
        fontSize: 9,
        fontWeight: 700,
        fontFamily: 'var(--font-mono)',
        background: m.bg,
        color: m.color,
        border: `1px solid ${m.color}30`,
        whiteSpace: 'nowrap',
      }}
    >
      {m.label}
    </span>
  );
}

export default function AnchorsPage() {
  const { configs: modelConfigs } = useModelConfigs();
  const { isPro } = useUserMode();
  const [anchors, setAnchors] = useState<AnchorDef[]>(INITIAL_ANCHORS);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [desc, setDesc] = useState('');
  const [provider, setProvider] = useState<ProviderId>('bedrock');
  const [model, setModel] = useState(PROVIDERS.bedrock.defaultModel);
  const [modelConfigId, setModelConfigId] = useState('');

  function pickProvider(p: ProviderId) {
    setProvider(p);
    setModel(providerMeta(p).defaultModel || model);
    setModelConfigId('');
  }

  function addAnchor() {
    if (!name.trim() || !role.trim() || !model.trim()) return;
    setAnchors((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        name: name.trim(),
        role: role.trim().toLowerCase().replace(/\s+/g, '-'),
        desc: desc.trim() || 'New student',
        provider: isPro ? provider : 'bedrock',
        model: isPro ? model.trim() : PROVIDERS.bedrock.defaultModel,
        modelConfigId: isPro ? modelConfigId || undefined : undefined,
        color: providerMeta(isPro ? provider : 'bedrock').color,
      },
    ]);
    setName(''); setRole(''); setDesc('');
    setProvider('bedrock'); setModel(PROVIDERS.bedrock.defaultModel); setModelConfigId('');
    setDrawerOpen(false);
  }

  function removeAnchor(id: string) {
    setAnchors((prev) => prev.filter((a) => a.id !== id));
  }

  const providerModels = modelConfigs.filter((c) => c.provider === provider);

  return (
    <div style={{ padding: '28px 24px', maxWidth: 1100 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-display)', color: 'hsl(var(--foreground))', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Users size={20} color="hsl(var(--member))" />
            Class Roster
          </h1>
          <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', marginTop: 4 }}>
            Every student brings their own brain — Bedrock, Anthropic, OpenAI, Groq, OpenRouter, Ollama.
            Seating is automatic: the Teacher enrolls a class the moment one is needed. This roster is only for Pro tinkerers.
          </p>
        </div>

        {/* + Add Anchor — indigo, not purple gradient */}
        <button
          onClick={() => setDrawerOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '9px 16px',
            background: 'hsl(var(--primary))',
            border: 'none',
            borderRadius: 8,
            color: 'hsl(var(--primary-foreground))',
            fontWeight: 700,
            fontSize: 12,
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.85'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
        >
          <Plus size={14} /> Enroll Student
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
        {anchors.map((anchor) => (
          <div
            key={anchor.id}
            style={{
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: 14,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = `${anchor.color}60`; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'hsl(var(--border))'; }}
          >
            {/* Color top accent */}
            <div style={{ height: 3, background: anchor.color }} />
            <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      background: `${anchor.color.replace(')', ' / 0.12)')}`,
                      border: `1px solid ${anchor.color.replace(')', ' / 0.3)')}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: anchor.color,
                      flexShrink: 0,
                    }}
                  >
                    {<MessageSquare size={15} />}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>
                      {anchor.name}
                    </div>
                    <div style={{ fontSize: 10, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }} title={anchor.model}>
                      {anchor.model}
                    </div>
                  </div>
                </div>

              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <ProviderBadge provider={anchor.provider} />
                {anchor.modelConfigId && (
                  <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'hsl(var(--muted-foreground))' }}>
                    → {modelConfigs.find((c) => c.id === anchor.modelConfigId)?.name ?? 'saved config'}
                  </span>
                )}
              </div>

              <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', lineHeight: 1.6, flex: 1 }}>
                {anchor.desc}
              </p>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  style={{
                    flex: 1,
                    padding: '7px',
                    background: 'hsl(var(--raised))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 7,
                    color: 'hsl(var(--foreground))',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'hsl(var(--foreground))'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'hsl(var(--muted-foreground))'; }}
                >
                  Edit
                </button>
                <button
                  onClick={() => removeAnchor(anchor.id)}
                  style={{
                    padding: '7px 12px',
                    background: 'transparent',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 7,
                    color: 'hsl(var(--muted-foreground))',
                    fontSize: 11,
                    cursor: 'pointer',
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {drawerOpen && (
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
          onClick={(e) => { if (e.target === e.currentTarget) setDrawerOpen(false); }}
        >
          <div
            className="animate-slide-in-right"
            style={{
              width: 400,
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
                Enroll Student
              </h2>
              <button
                onClick={() => setDrawerOpen(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--muted-foreground))', display: 'flex' }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={labelStyle}>NAME</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Security Auditor" style={inputStyle} />
              </div>

              <div>
                <label style={labelStyle}>ROLE</label>
                <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. security-auditor" style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }} />
              </div>

              {!isPro ? (
                <div
                  style={{
                    padding: '12px 14px',
                    background: 'hsl(var(--teal) / 0.07)',
                    border: '1px solid hsl(var(--teal) / 0.3)',
                    borderRadius: 8,
                    fontSize: 12,
                    color: 'hsl(var(--muted-foreground))',
                    lineHeight: 1.6,
                  }}
                >
                  <strong style={{ color: 'hsl(var(--foreground))' }}>Brain: Auto.</strong>{' '}
                  The Teacher picks the best model for this student.{' '}
                  <a href="/dashboard/settings" style={{ color: 'hsl(var(--primary))', fontWeight: 600 }}>
                    Switch to Pro
                  </a>{' '}
                  for manual control.
                </div>
              ) : (
                <>
                  <div>
                    <label style={labelStyle}>MODEL PROVIDER</label>
                    <select value={provider} onChange={(e) => pickProvider(e.target.value as ProviderId)} style={inputStyle}>
                      {PROVIDER_IDS.map((p) => (
                        <option key={p} value={p}>{PROVIDERS[p].label}</option>
                      ))}
                    </select>
                    <p style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', marginTop: 6, lineHeight: 1.5 }}>
                      {providerMeta(provider).help}
                    </p>
                  </div>

                  {providerModels.length > 0 && (
                    <div>
                      <label style={labelStyle}>SAVED CONFIG (OPTIONAL)</label>
                      <select value={modelConfigId} onChange={(e) => {
                        setModelConfigId(e.target.value);
                        const found = modelConfigs.find((c) => c.id === e.target.value);
                        if (found) setModel(found.modelString);
                      }} style={inputStyle}>
                        <option value="">Manual model string…</option>
                        {providerModels.map((c) => (
                          <option key={c.id} value={c.id}>{c.name} — {c.modelString}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label style={labelStyle}>MODEL</label>
                    <input value={model} onChange={(e) => setModel(e.target.value)} placeholder={providerMeta(provider).modelPlaceholder} style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }} />
                  </div>
                </>
              )}

              <div>
                <label style={labelStyle}>DESCRIPTION</label>
                <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="What does this anchor specialize in?" rows={4} style={{ ...inputStyle, resize: 'none', lineHeight: 1.6 }} />
              </div>
            </div>

            <div style={{ padding: '16px 20px', borderTop: '1px solid hsl(var(--border))', display: 'flex', gap: 8 }}>
              <button
                onClick={() => setDrawerOpen(false)}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: 'hsl(var(--raised))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 8,
                  color: 'hsl(var(--muted-foreground))',
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={addAnchor}
                disabled={!name.trim() || !role.trim() || !model.trim()}
                style={{
                  flex: 2,
                  padding: '10px',
                  background: name.trim() && role.trim() && model.trim() ? 'hsl(var(--primary))' : 'hsl(var(--raised))',
                  border: 'none',
                  borderRadius: 8,
                  color: name.trim() && role.trim() && model.trim() ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: name.trim() && role.trim() && model.trim() ? 'pointer' : 'not-allowed',
                  opacity: name.trim() && role.trim() && model.trim() ? 1 : 0.5,
                }}
              >
                Enroll student
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 600,
  color: 'hsl(var(--muted-foreground))',
  display: 'block',
  marginBottom: 6,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'hsl(var(--surface))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 8,
  padding: '10px 12px',
  color: 'hsl(var(--foreground))',
  fontSize: 13,
  outline: 'none',
  fontFamily: 'var(--font-sans)',
};
