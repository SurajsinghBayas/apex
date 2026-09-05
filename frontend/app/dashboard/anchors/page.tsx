'use client';

import { useState } from 'react';
import { Users, Plus, Cpu, MessageSquare, X } from 'lucide-react';

type AnchorKind = 'technical' | 'non-technical';

interface AnchorDef {
  id: string;
  name: string;
  role: string;
  kind: AnchorKind;
  desc: string;
  model: string;
  color: string;
}

const INITIAL_ANCHORS: AnchorDef[] = [
  { id: 'a-1', name: 'Researcher', role: 'researcher', kind: 'non-technical', desc: 'Finds and summarizes information from multiple sources.', model: 'gpt-4o', color: 'hsl(var(--teal))' },
  { id: 'a-2', name: 'Writer',     role: 'writer',     kind: 'non-technical', desc: 'Crafts clear, engaging written content.', model: 'claude-3.5-sonnet', color: 'hsl(var(--teal))' },
  { id: 'a-3', name: 'Coder',      role: 'coder',      kind: 'technical',     desc: 'Writes, reviews, and debugs code.', model: 'gpt-4o', color: 'hsl(var(--indigo))' },
  { id: 'a-4', name: 'Reviewer',   role: 'critic',     kind: 'technical',     desc: 'Reviews architecture, security, and code quality.', model: 'claude-3.5-sonnet', color: 'hsl(var(--indigo))' },
];

function KindBadge({ kind }: { kind: AnchorKind }) {
  const isTech = kind === 'technical';
  return (
    <span
      style={{
        padding: '2px 8px',
        borderRadius: 100,
        fontSize: 9,
        fontWeight: 700,
        fontFamily: 'var(--font-mono)',
        letterSpacing: '0.05em',
        textTransform: 'uppercase',
        background: isTech ? 'hsl(var(--indigo) / 0.12)' : 'hsl(var(--teal) / 0.12)',
        color: isTech ? 'hsl(var(--indigo))' : 'hsl(var(--teal))',
        border: `1px solid ${isTech ? 'hsl(var(--indigo) / 0.3)' : 'hsl(var(--teal) / 0.3)'}`,
      }}
    >
      {isTech ? 'Technical' : 'Non-technical'}
    </span>
  );
}

export default function AnchorsPage() {
  const [anchors, setAnchors] = useState<AnchorDef[]>(INITIAL_ANCHORS);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [name, setName]     = useState('');
  const [role, setRole]     = useState('');
  const [kind, setKind]     = useState<AnchorKind>('non-technical');
  const [desc, setDesc]     = useState('');

  function addAnchor() {
    if (!name.trim() || !role.trim()) return;
    setAnchors((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        name: name.trim(),
        role: role.trim().toLowerCase().replace(/\s+/g, '-'),
        kind,
        desc: desc.trim() || 'Custom anchor',
        model: 'gpt-4o',
        color: kind === 'technical' ? 'hsl(var(--indigo))' : 'hsl(var(--teal))',
      },
    ]);
    setName(''); setRole(''); setDesc(''); setKind('non-technical');
    setDrawerOpen(false);
  }

  function removeAnchor(id: string) {
    setAnchors((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <div style={{ padding: '28px 24px', maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-display)', color: 'hsl(var(--foreground))', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Users size={20} color="hsl(var(--member))" />
            Team
          </h1>
          <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', marginTop: 4 }}>
            Anchors are the specialists Legend calls on. Add technical or non-technical members.
          </p>
        </div>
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
        >
          <Plus size={14} /> Add Anchor
        </button>
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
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
          >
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
                    {anchor.kind === 'technical' ? <Cpu size={15} /> : <MessageSquare size={15} />}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>
                      {anchor.name}
                    </div>
                    <div style={{ fontSize: 10, color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}>
                      {anchor.model}
                    </div>
                  </div>
                </div>
                <KindBadge kind={anchor.kind} />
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

      {/* Drawer */}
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
                Add Anchor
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
                <label style={{ fontSize: 11, fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: 6 }}>
                  NAME
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Security Auditor"
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: 6 }}>
                  ROLE
                </label>
                <input
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. security-auditor"
                  style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
                />
              </div>

              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: 6 }}>
                  TYPE
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(['non-technical', 'technical'] as AnchorKind[]).map((k) => (
                    <button
                      key={k}
                      onClick={() => setKind(k)}
                      style={{
                        flex: 1,
                        padding: '10px',
                        background: kind === k ? (k === 'technical' ? 'hsl(var(--indigo) / 0.12)' : 'hsl(var(--teal) / 0.12)') : 'hsl(var(--surface))',
                        border: `1px solid ${kind === k ? (k === 'technical' ? 'hsl(var(--indigo) / 0.5)' : 'hsl(var(--teal) / 0.5)') : 'hsl(var(--border))'}`,
                        borderRadius: 8,
                        color: kind === k ? (k === 'technical' ? 'hsl(var(--indigo))' : 'hsl(var(--teal))') : 'hsl(var(--muted-foreground))',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        textTransform: 'capitalize',
                      }}
                    >
                      {k.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: 6 }}>
                  DESCRIPTION
                </label>
                <textarea
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="What does this anchor specialize in?"
                  rows={4}
                  style={{ ...inputStyle, resize: 'none', lineHeight: 1.6 }}
                />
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
                disabled={!name.trim() || !role.trim()}
                style={{
                  flex: 2,
                  padding: '10px',
                  background: name.trim() && role.trim() ? 'hsl(var(--primary))' : 'hsl(var(--raised))',
                  border: 'none',
                  borderRadius: 8,
                  color: name.trim() && role.trim() ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: name.trim() && role.trim() ? 'pointer' : 'not-allowed',
                  opacity: name.trim() && role.trim() ? 1 : 0.5,
                }}
              >
                Add to team
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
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
  fontFamily: 'var(--font-sans)',
};
