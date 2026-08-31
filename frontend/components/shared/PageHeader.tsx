import type { ReactNode } from 'react';

interface PageHeaderProps {
  title:       string;
  subtitle?:   string;
  action?:     ReactNode;
}

// PageHeader — frontend.md §4.2 shared component
export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div
      style={{
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'space-between',
        marginBottom:   24,
        gap:            16,
        flexWrap:       'wrap',
      }}
    >
      <div>
        <h1
          style={{
            fontSize:    22,
            fontWeight:  700,
            color:       'hsl(var(--foreground))',
            fontFamily:  'var(--font-display)',
            letterSpacing: '-0.01em',
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))', marginTop: 3 }}>
            {subtitle}
          </p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
