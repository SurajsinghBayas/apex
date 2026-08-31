import { Sidebar } from '@/components/layout/Sidebar';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Apex',
  description: 'Multi-Agent AI Platform',
};

// App shell — frontend.md §3 (app) route group layout
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'hsl(var(--background))' }}>
      <Sidebar />
      <main
        style={{
          flex:          1,
          overflowY:     'auto',
          overflowX:     'hidden',
          display:       'flex',
          flexDirection: 'column',
          minHeight:     0,
        }}
      >
        {children}
      </main>
    </div>
  );
}
