'use client';

import { useState } from 'react';
import { LucideIcon } from 'lucide-react';

interface Feature {
  icon:  LucideIcon;
  title: string;
  desc:  string;
  color: string;
}

export function FeatureCard({ icon: Icon, title, desc, color }: Feature) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background:   'hsl(var(--card))',
        border:       `1px solid ${hovered ? color : 'hsl(var(--border))'}`,
        borderRadius: '16px',
        padding:      '24px',
        transition:   'border-color 0.2s, transform 0.2s, box-shadow 0.2s',
        transform:    hovered ? 'translateY(-3px)' : 'translateY(0)',
        boxShadow:    hovered ? `0 8px 24px ${color}25` : 'none',
        cursor:       'default',
      }}
    >
      <div
        style={{
          background:   `${color}20`,
          border:       `1px solid ${color}40`,
          borderRadius: '12px',
          padding:      '12px',
          display:      'inline-flex',
          marginBottom: 16,
        }}
      >
        <Icon size={22} color={color} />
      </div>
      <h3 style={{ fontSize: 16, fontWeight: 700, color: 'white', marginBottom: 8 }}>
        {title}
      </h3>
      <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))', lineHeight: 1.7 }}>
        {desc}
      </p>
    </div>
  );
}
