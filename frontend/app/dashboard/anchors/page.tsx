import type { Metadata } from 'next';
import { Bot, Plus, Settings2, Cpu } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Agents — Apex',
  description: 'Manage your AI anchor agents',
};

const DEFAULT_ANCHORS = [
  { id: 'anchor-researcher',  name: 'Researcher',       model: 'gpt-4o',            persona: 'Thorough research and fact-finding specialist',  color: '#6d28d9' },
  { id: 'anchor-devil',       name: "Devil's Advocate",  model: 'claude-3.5-sonnet', persona: 'Critical thinker who challenges all assumptions',  color: '#0891b2' },
  { id: 'anchor-summarizer',  name: 'Summarizer',        model: 'gemini-1.5-pro',    persona: 'Synthesis and concise summary specialist',        color: '#059669' },
];

export default function AnchorsPage() {
  return (
    <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'white', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bot size={22} color="hsl(261,80%,70%)" />
            Anchor Agents
          </h1>
          <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))', marginTop: 3 }}>
            Configure your specialist AI agents — each Anchor has its own model, persona, and context
          </p>
        </div>
        <button
          style={{
            background:   'linear-gradient(135deg, hsl(261,80%,55%), hsl(280,70%,60%))',
            border:       'none',
            borderRadius: '10px',
            padding:      '10px 18px',
            color:        'white',
            fontWeight:   600,
            fontSize:     13,
            cursor:       'pointer',
            display:      'flex',
            alignItems:   'center',
            gap:          6,
            boxShadow:    '0 4px 12px hsl(261,80%,55% / 0.35)',
          }}
        >
          <Plus size={15} /> Add Anchor
        </button>
      </div>

      {/* Agent cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
        {DEFAULT_ANCHORS.map((anchor) => (
          <div
            key={anchor.id}
            style={{
              background:   'hsl(var(--card))',
              border:       '1px solid hsl(var(--border))',
              borderRadius: '14px',
              overflow:     'hidden',
            }}
          >
            <div style={{ height: 3, background: anchor.color }} />
            <div style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{ background: `${anchor.color}20`, border: `1px solid ${anchor.color}40`, borderRadius: 10, padding: 10, display: 'flex' }}>
                  <Cpu size={18} color={anchor.color} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: 'white' }}>{anchor.name}</div>
                  <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', marginTop: 2 }}>{anchor.model}</div>
                </div>
                <button
                  style={{
                    marginLeft:   'auto',
                    background:   'hsl(var(--secondary))',
                    border:       '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    padding:      '6px 10px',
                    cursor:       'pointer',
                    color:        'hsl(var(--muted-foreground))',
                    display:      'flex',
                    alignItems:   'center',
                    gap:          4,
                    fontSize:     12,
                  }}
                >
                  <Settings2 size={13} /> Edit
                </button>
              </div>
              <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', lineHeight: 1.6 }}>
                {anchor.persona}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Info banner */}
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
        <strong style={{ color: 'white' }}>Phase 1:</strong> Anchors are pre-seeded for demo purposes.
        In Phase 2, you will be able to create custom anchors, set system prompts, choose models, and save them as templates.
      </div>
    </div>
  );
}
