'use client';

import { Bot, Plus, Settings2, Cpu } from 'lucide-react';

const DEFAULT_ANCHORS = [
  { id: 'anchor-researcher', name: 'Researcher',       model: 'gpt-4o',            persona: 'Thorough research and fact-finding specialist',  color: '#0284C7' },
  { id: 'anchor-devil',      name: "Devil's Advocate",  model: 'claude-3.5-sonnet', persona: 'Critical thinker who challenges all assumptions',  color: '#0891b2' },
  { id: 'anchor-summarizer', name: 'Summarizer',        model: 'gemini-1.5-pro',    persona: 'Synthesis and concise summary specialist',        color: '#059669' },
];

export default function AnchorsPage() {
  return (
    <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'hsl(var(--foreground))', display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-display)' }}>
            <Bot size={22} color="hsl(var(--indigo))" />
            Anchor Agents
          </h1>
          <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))', marginTop: 3 }}>
            Configure your specialist AI agents — each Anchor has its own model, persona, and context
          </p>
        </div>

        {/* + Add Anchor — indigo, not purple gradient */}
        <button
          style={{
            background:   'hsl(var(--indigo))',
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
            fontFamily:   'var(--font-display)',
            transition:   'opacity 0.15s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.85'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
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
              display:      'flex',
              flexDirection: 'column',
              transition:   'border-color 0.15s',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = `${anchor.color}60`; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'hsl(var(--border))'; }}
          >
            {/* Color top accent */}
            <div style={{ height: 3, background: anchor.color }} />

            <div style={{ padding: '18px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Icon + name + edit */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ background: `${anchor.color}20`, border: `1px solid ${anchor.color}40`, borderRadius: 10, padding: 10, display: 'flex', flexShrink: 0 }}>
                  <Cpu size={18} color={anchor.color} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>{anchor.name}</div>
                  {/* Model badge — JetBrains Mono, teal */}
                  <span
                    style={{
                      display:      'inline-block',
                      marginTop:    4,
                      background:   'hsl(var(--card))',
                      border:       '1px solid hsl(var(--border-strong))',
                      borderRadius: '4px',
                      padding:      '1px 6px',
                      fontSize:     10,
                      fontFamily:   'var(--font-mono)',
                      color:        'hsl(var(--teal))',
                    }}
                  >
                    {anchor.model}
                  </span>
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
                    transition:   'all 0.15s',
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'hsl(var(--foreground))'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'hsl(var(--muted-foreground))'; }}
                >
                  <Settings2 size={13} /> Edit
                </button>
              </div>

              <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', lineHeight: 1.6 }}>
                {anchor.persona}
              </p>

              {/* Status row at the bottom of each card */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 'auto', paddingTop: 8, borderTop: '1px solid hsl(var(--border-subtle))' }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'hsl(var(--green))' }} />
                <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'hsl(var(--green))' }}>
                  ready
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Phase 1 banner — left-border callout */}
      <div
        style={{
          borderLeft:   '3px solid hsl(var(--primary))',
          background:   'hsl(var(--primary) / 0.08)',
          borderRadius: '0 8px 8px 0',
          padding:      '12px 16px',
          maxWidth:     700,
          fontSize:     13,
          color:        'hsl(var(--muted-foreground))',
          lineHeight:   1.6,
        }}
      >
        <strong style={{ color: 'hsl(var(--foreground))' }}>Phase 1:</strong> Anchors are pre-seeded for demo purposes.
        In Phase 2, you will be able to create custom anchors, set system prompts, choose models, and save them as templates.
      </div>
    </div>
  );
}
