'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  PlayCircle,
  FolderOpen,
  Cpu,
  ScrollText,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useUiStore } from '@/store/uiStore';

const NAV_ITEMS = [
  { href: '/dashboard',        icon: LayoutGrid,  label: 'Dashboard'    },
  { href: '/session/new',      icon: PlayCircle,  label: 'Sessions'     },
  { href: '/dashboard/anchors',icon: FolderOpen,  label: 'Projects'     },
  { href: '/settings/models',  icon: Cpu,         label: 'Model Config' },
  { href: '/audit',            icon: ScrollText,  label: 'Audit Log'    },
];


// Apex wordmark — geometric A, no icon
function ApexMark({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-label="Apex"
    >
      {/* Triangle/chevron mark in amber */}
      <path
        d="M12 3L22 19H2L12 3Z"
        fill="none"
        stroke="hsl(38,92%,50%)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 14H16.5"
        stroke="hsl(38,92%,50%)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Sidebar() {
  const pathname     = usePathname();
  const sidebarOpen  = useUiStore((s) => s.sidebarOpen);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);

  return (
    <aside
      style={{
        width:         sidebarOpen ? 216 : 60,
        minWidth:      sidebarOpen ? 216 : 60,
        background:    'hsl(var(--card))',
        borderRight:   '1px solid hsl(var(--border))',
        display:       'flex',
        flexDirection: 'column',
        transition:    'width 0.22s ease, min-width 0.22s ease',
        overflow:      'hidden',
        position:      'relative',
        zIndex:        10,
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding:      '18px 14px 14px',
          display:      'flex',
          alignItems:   'center',
          gap:          10,
          borderBottom: '1px solid hsl(var(--border))',
          minHeight:    60,
        }}
      >
        <div style={{ flexShrink: 0 }}>
          <ApexMark size={22} />
        </div>
        {sidebarOpen && (
          <span
            style={{
              fontSize:    17,
              fontWeight:  800,
              fontFamily:  'var(--font-display)',
              color:       'hsl(var(--foreground))',
              whiteSpace:  'nowrap',
              letterSpacing: '-0.02em',
            }}
          >
            Apex
          </span>
        )}
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href + '/'));
          return (
            <Link
              key={href}
              href={href}
              style={{
                display:       'flex',
                alignItems:    'center',
                gap:           10,
                padding:       '8px 10px',
                borderRadius:  '8px',
                background:    active ? 'hsl(38 92% 50% / 0.12)' : 'transparent',
                border:        `1px solid ${active ? 'hsl(38 92% 50% / 0.25)' : 'transparent'}`,
                color:         active ? 'hsl(38,92%,58%)' : 'hsl(var(--muted-foreground))',
                textDecoration: 'none',
                fontWeight:    active ? 600 : 400,
                fontSize:      13,
                transition:    'all 0.15s',
                whiteSpace:    'nowrap',
                overflow:      'hidden',
              }}
            >
              <Icon size={15} style={{ flexShrink: 0 }} />
              {sidebarOpen && label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div
        style={{
          padding:       '10px 8px',
          borderTop:     '1px solid hsl(var(--border))',
          display:       'flex',
          flexDirection: 'column',
          gap:           4,
        }}
      >
        {sidebarOpen && (
          <div style={{ padding: '6px 10px', fontSize: 10, color: 'hsl(var(--muted-foreground))', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            Phase 1 · v0.1
          </div>
        )}
        <button
          onClick={toggleSidebar}
          style={{
            display:        'flex',
            alignItems:     'center',
            justifyContent: sidebarOpen ? 'flex-end' : 'center',
            gap:            6,
            padding:        '7px 10px',
            background:     'transparent',
            border:         'none',
            borderRadius:   '8px',
            cursor:         'pointer',
            color:          'hsl(var(--muted-foreground))',
            fontSize:       12,
            transition:     'color 0.15s',
            width:          '100%',
          }}
        >
          {sidebarOpen
            ? <><span>Collapse</span><ChevronLeft size={13} /></>
            : <ChevronRight size={13} />}
        </button>
      </div>
    </aside>
  );
}
