import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon:        LucideIcon;
  headline:    string;
  description: string;
  action?:     ReactNode;
}

// EmptyState — frontend.md §9
// Three elements: what's missing, why it matters, what to do next
// No stock illustrations — single subtle lucide icon only
export function EmptyState({ icon: Icon, headline, description, action }: EmptyStateProps) {
  return (
    <div
      style={{
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        padding:        '60px 24px',
        gap:            12,
        textAlign:      'center',
        border:         '1px dashed hsl(var(--border))',
        borderRadius:   '12px',
        background:     'hsl(var(--surface))',
      }}
    >
      <Icon size={28} color="hsl(var(--muted-foreground))" strokeWidth={1.5} />
      <div>
        <p style={{ fontSize: 14, fontWeight: 600, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-display)' }}>
          {headline}
        </p>
        <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))', marginTop: 4, maxWidth: 320 }}>
          {description}
        </p>
      </div>
      {action && <div style={{ marginTop: 4 }}>{action}</div>}
    </div>
  );
}
