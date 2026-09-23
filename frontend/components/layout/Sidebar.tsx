'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Crown,
  LayoutGrid,
  PlayCircle,
  Users,
  Cpu,
  ScrollText,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useUiStore     } from '@/store/uiStore';
import { useSessionStore } from '@/store/sessionStore';

const NAV_ITEMS = [
  { href: '/dashboard',         icon: LayoutGrid, label: 'Homeroom'      },
  { href: '/session/new',       icon: PlayCircle, label: 'New Class'     },
  { href: '/dashboard/anchors', icon: Users,      label: 'Class Roster'  },
  { href: '/settings/models',   icon: Cpu,        label: 'Supply Closet' },
  { href: '/audit',             icon: ScrollText, label: "Principal's Office" },
];

function ApexMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-label="Apex">
      <path d="M12 3L22 19H2L12 3Z" fill="none" stroke="hsl(38,92%,50%)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M7.5 14H16.5" stroke="hsl(38,92%,50%)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Sidebar() {
  const pathname      = usePathname();
  const sidebarOpen   = useUiStore((s) => s.sidebarOpen);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const sessionStatus = useSessionStore((s) => s.status);
  const totalTokens   = useSessionStore((s) => s.totalTokens  ?? 0);
  const totalCostUsd  = useSessionStore((s) => s.totalCostUsd ?? 0);

  const isRunning = ['running', 'planning', 'merging'].includes(sessionStatus);

  // Budget bar: cap at $0.50
  const budget     = 0.50;
  const usedPct    = Math.min((totalCostUsd / budget) * 100, 100);

  return (
    <aside
      style={{
        width:         sidebarOpen ? 224 : 64,
        minWidth:      sidebarOpen ? 224 : 64,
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
        <div style={{ flexShrink: 0, position: 'relative' }}>
          <ApexMark size={22} />
          <span
            className="animate-dot-pulse"
            style={{
              position: 'absolute',
              bottom: -1,
              right: -1,
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: 'hsl(var(--captain))',
              border: '1.5px solid hsl(var(--card))',
            }}
          />
        </div>
        {sidebarOpen && (
            <div style={{ minWidth: 0 }}>
              <div className="font-hand" style={{ fontSize: 22, fontWeight: 700, color: 'hsl(var(--foreground))', lineHeight: 1 }}>
                Apex Paper Co.
              </div>
              <div style={{ fontSize: 10, color: 'hsl(var(--muted-foreground))' }}>
                Class is in session
              </div>
            </div>
        )}
      </div>

      {/* Captain card */}
      {sidebarOpen && (
        <div style={{ padding: '12px 10px 4px' }}>
          <Link
            href="/session/new"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 12px',
              borderRadius: 10,
              background: 'hsl(var(--captain) / 0.07)',
              border: '1px solid hsl(var(--captain) / 0.25)',
              textDecoration: 'none',
              transition: 'all 0.15s',
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: 'hsl(var(--captain) / 0.15)',
                border: '1px solid hsl(var(--captain) / 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'hsl(var(--captain))',
                flexShrink: 0,
              }}
            >
              <Crown size={14} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="font-hand" style={{ fontSize: 20, fontWeight: 700, color: 'hsl(var(--foreground))', lineHeight: 1 }}>
                Teacher
              </div>
              <div style={{ fontSize: 10, color: 'hsl(var(--muted-foreground))' }}>
                Ask about anything
              </div>
            </div>
          </Link>
        </div>
      )}

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href + '/'));
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 10px',
                borderRadius: 8,
                background: active ? 'hsl(38 92% 50% / 0.12)' : 'transparent',
                border: `1px solid ${active ? 'hsl(38 92% 50% / 0.25)' : 'transparent'}`,
                color: active ? 'hsl(38,92%,58%)' : 'hsl(var(--muted-foreground))',
                textDecoration: 'none',
                fontWeight: active ? 600 : 400,
                fontSize: 13,
                transition: 'all 0.15s',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              <Icon size={15} style={{ flexShrink: 0 }} />
              {sidebarOpen && label}

              {/* Running status dot — only shown when session is active */}
              {isRunning && sidebarOpen && active && (
                <span
                  className="animate-pulse"
                  style={{
                    marginLeft:   'auto',
                    width:        7,
                    height:       7,
                    borderRadius: '50%',
                    background:   'hsl(var(--green))',
                    color:        'hsl(var(--green))',
                    flexShrink:   0,
                  }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Token budget */}
      {sidebarOpen && (
        <div
          style={{
            padding:       '10px 14px',
            borderTop:     '1px solid hsl(var(--border))',
          }}
        >
          <div
            style={{
              fontSize:      9,
              fontFamily:    'var(--font-mono)',
              color:         'hsl(var(--muted-foreground))',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom:  6,
            }}
          >
            token budget
          </div>
          {/* Progress bar */}
          <div
            style={{
              height:       3,
              background:   'hsl(var(--border))',
              borderRadius: 2,
              overflow:     'hidden',
              marginBottom: 5,
            }}
          >
            <div
              style={{
                height:     '100%',
                width:      `${usedPct}%`,
                background: 'linear-gradient(90deg, hsl(var(--indigo)), hsl(var(--teal)))',
                borderRadius: 2,
                transition: 'width 0.4s ease',
              }}
            />
          </div>
          <div
            style={{
              fontSize:   9,
              fontFamily: 'var(--font-mono)',
              color:      'hsl(var(--muted-foreground))',
            }}
          >
            ${totalCostUsd.toFixed(2)} / ${budget.toFixed(2)}
          </div>
        </div>
      )}

      {/* Footer */}
      <div
        style={{
          padding: '10px 8px',
          borderTop: '1px solid hsl(var(--border))',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        {sidebarOpen && (
          <div
            style={{
              padding: '6px 10px',
              fontSize: 10,
              color: 'hsl(var(--muted-foreground))',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              fontFamily: 'var(--font-mono)',
            }}
          >
            Phase 1 · v0.1
          </div>
        )}
        <button
          onClick={toggleSidebar}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarOpen ? 'flex-end' : 'center',
            gap: 6,
            padding: '7px 10px',
            background: 'transparent',
            border: 'none',
            borderRadius: 8,
            cursor: 'pointer',
            color: 'hsl(var(--muted-foreground))',
            fontSize: 12,
            transition: 'color 0.15s',
            width: '100%',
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
