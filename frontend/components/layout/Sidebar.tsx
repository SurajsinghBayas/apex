'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Bot, Settings, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';

const NAV_ITEMS = [
  { href: '/dashboard',         icon: LayoutDashboard, label: 'Dashboard'  },
  { href: '/dashboard/anchors', icon: Bot,             label: 'Agents'     },
  { href: '/dashboard/settings',icon: Settings,        label: 'Settings'   },
];

export function Sidebar() {
  const pathname    = usePathname();
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);

  return (
    <aside
      style={{
        width:          sidebarOpen ? 220 : 64,
        minWidth:       sidebarOpen ? 220 : 64,
        background:     'hsl(var(--card))',
        borderRight:    '1px solid hsl(var(--border))',
        display:        'flex',
        flexDirection:  'column',
        transition:     'width 0.25s ease, min-width 0.25s ease',
        overflow:       'hidden',
        position:       'relative',
        zIndex:         10,
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding:      '20px 16px 16px',
          display:      'flex',
          alignItems:   'center',
          gap:          10,
          borderBottom: '1px solid hsl(var(--border))',
          minHeight:    64,
        }}
      >
        <div
          style={{
            background:   'linear-gradient(135deg, hsl(261 80% 55%), hsl(280 70% 60%))',
            borderRadius: '10px',
            padding:      '7px',
            display:      'flex',
            flexShrink:   0,
            boxShadow:    '0 4px 12px hsl(261 80% 55% / 0.4)',
          }}
        >
          <Zap size={16} color="white" fill="white" />
        </div>
        {sidebarOpen && (
          <span
            style={{
              fontSize:    18,
              fontWeight:  800,
              background:  'linear-gradient(135deg, hsl(261 80% 75%), hsl(200 80% 75%))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              whiteSpace:  'nowrap',
            }}
          >
            Apex
          </span>
        )}
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              style={{
                display:      'flex',
                alignItems:   'center',
                gap:          10,
                padding:      '9px 10px',
                borderRadius: '10px',
                background:   active ? 'hsl(261 80% 55% / 0.15)' : 'transparent',
                border:       `1px solid ${active ? 'hsl(261 80% 55% / 0.3)' : 'transparent'}`,
                color:        active ? 'hsl(261 80% 75%)' : 'hsl(var(--muted-foreground))',
                textDecoration: 'none',
                fontWeight:   active ? 600 : 400,
                fontSize:     13,
                transition:   'all 0.2s',
                whiteSpace:   'nowrap',
                overflow:     'hidden',
              }}
            >
              <Icon size={16} style={{ flexShrink: 0 }} />
              {sidebarOpen && label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div
        style={{
          padding:    '12px 8px',
          borderTop:  '1px solid hsl(var(--border))',
          display:    'flex',
          flexDirection: 'column',
          gap:        4,
        }}
      >
        {sidebarOpen && (
          <div style={{ padding: '8px 10px', fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
            Apex v0.1.0 — Phase 1
          </div>
        )}

        {/* Collapse toggle */}
        <button
          onClick={toggleSidebar}
          style={{
            display:      'flex',
            alignItems:   'center',
            justifyContent: sidebarOpen ? 'flex-end' : 'center',
            gap:          6,
            padding:      '8px 10px',
            background:   'transparent',
            border:       'none',
            borderRadius: '8px',
            cursor:       'pointer',
            color:        'hsl(var(--muted-foreground))',
            fontSize:     12,
            transition:   'all 0.2s',
            width:        '100%',
          }}
        >
          {sidebarOpen ? <><span>Collapse</span><ChevronLeft size={14} /></> : <ChevronRight size={14} />}
        </button>
      </div>
    </aside>
  );
}
