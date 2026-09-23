import { Sidebar        } from '@/components/layout/Sidebar';
import { Topbar         } from '@/components/layout/Topbar';
import { GlobalStatusBar } from '@/components/session/GlobalStatusBar';

interface AppShellProps {
  children: React.ReactNode;
  /** Allow main content to fill height without overflow scroll (for session pages) */
  fillHeight?: boolean;
}

export function AppShell({ children, fillHeight = false }: AppShellProps) {
  return (
    <div
      style={{
        display:       'flex',
        flexDirection: 'column',
        height:        '100vh',
        overflow:      'hidden',
        background:    'hsl(var(--background))',
      }}
    >
      <Topbar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', minHeight: 0 }}>
        <Sidebar />
        <main
          style={{
            flex:          1,
            display:       'flex',
            flexDirection: 'column',
            overflow:      fillHeight ? 'hidden' : 'auto',
            minHeight:     0,
          }}
        >
          {children}
        </main>
      </div>
      {/* Global bottom status bar — visible on ALL pages */}
      <GlobalStatusBar />
    </div>
  );
}
