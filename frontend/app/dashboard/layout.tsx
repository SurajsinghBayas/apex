import { Sidebar } from '@/components/layout/Sidebar';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard — Apex',
  description: 'Manage and run your AI agent fleet',
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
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
          minHeight:     0,   /* critical: allows flex child to scroll inside a flex container */
        }}
      >
        {children}
      </main>
    </div>
  );
}
