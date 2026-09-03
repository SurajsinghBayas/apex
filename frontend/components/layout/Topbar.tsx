'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Plus, User, Sun, Moon } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';

/** Apex wordmark — triangle with crossbar */
function ApexMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-label="Apex">
      <path d="M12 3L22 19H2L12 3Z" fill="none" stroke="hsl(var(--primary))" strokeWidth="2" strokeLinejoin="round" />
      <path d="M7.5 14H16.5" stroke="hsl(var(--primary))" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Extract a human-readable page title from the current path */
function usePageTitle() {
  const pathname = usePathname();
  if (pathname === '/dashboard') return 'Projects';
  if (pathname?.startsWith('/session/new')) return 'New Session';
  if (pathname?.startsWith('/session/')) return 'Session';
  if (pathname?.startsWith('/audit')) return 'Audit Log';
  if (pathname?.startsWith('/settings/models')) return 'Model Config';
  if (pathname?.startsWith('/settings')) return 'Settings';
  return 'Apex';
}

export function Topbar() {
  const title       = usePageTitle();
  const theme       = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header
      style={{
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'space-between',
        height:         48,
        padding:        '0 16px',
        borderBottom:   '1px solid hsl(var(--border))',
        background:     'hsl(var(--card))',
        flexShrink:     0,
        zIndex:         20,
        gap:            12,
      }}
    >
      {/* Left: logo + title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <ApexMark size={20} />
          {/* Pulsing indigo dot — orchestrator indicator */}
          <span
            className="animate-dot-pulse"
            style={{
              position:     'absolute',
              bottom:       -1,
              right:        -1,
              width:        6,
              height:       6,
              borderRadius: '50%',
              background:   'hsl(var(--indigo))',
              border:       '1.5px solid hsl(var(--card))',
            }}
          />
        </div>

        <span
          style={{
            fontSize:      16,
            fontWeight:    800,
            fontFamily:    'var(--font-display)',
            color:         'hsl(var(--foreground))',
            letterSpacing: '-0.02em',
          }}
        >
          Apex
        </span>

        {title !== 'Apex' && (
          <>
            <span style={{ color: 'hsl(var(--border-strong))', fontSize: 14 }}>/</span>
            <span
              style={{
                fontSize:   13,
                fontWeight: 500,
                color:      'hsl(var(--muted-foreground))',
                fontFamily: 'var(--font-display)',
              }}
            >
              {title}
            </span>
          </>
        )}
      </div>

      {/* Right: new session + theme toggle + avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Link
          href="/session/new"
          id="topbar-new-session-btn"
          style={{
            display:        'flex',
            alignItems:     'center',
            gap:            5,
            padding:        '6px 14px',
            background:     'hsl(var(--primary))',
            border:         'none',
            borderRadius:   '7px',
            color:          'hsl(var(--primary-foreground))',
            fontWeight:     600,
            fontSize:       12,
            textDecoration: 'none',
            cursor:         'pointer',
            whiteSpace:     'nowrap',
            transition:     'opacity 0.15s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.opacity = '0.85'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.opacity = '1'; }}
        >
          <Plus size={13} /> New Session
        </Link>

        {/* Theme toggle */}
        <button
          id="topbar-theme-toggle"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
          aria-label="Toggle theme"
          style={{
            width:          30,
            height:         30,
            borderRadius:   '7px',
            background:     'hsl(var(--raised))',
            border:         '1px solid hsl(var(--border))',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            cursor:         'pointer',
            color:          'hsl(var(--foreground))',
            transition:     'all 0.15s',
            flexShrink:     0,
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget;
            el.style.borderColor = 'hsl(var(--border-strong))';
            el.style.background = 'hsl(var(--hover))';
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget;
            el.style.borderColor = 'hsl(var(--border))';
            el.style.background = 'hsl(var(--raised))';
          }}
        >
          {mounted ? (
            theme === 'dark' ? (
              <Sun size={14} style={{ color: 'hsl(var(--amber))' }} />
            ) : (
              <Moon size={14} style={{ color: 'hsl(var(--indigo))' }} />
            )
          ) : (
            <div style={{ width: 14, height: 14 }} />
          )}
        </button>

        {/* User avatar placeholder */}
        <div
          id="topbar-user-avatar"
          style={{
            width:          30,
            height:         30,
            borderRadius:   '50%',
            background:     'hsl(var(--raised))',
            border:         '1px solid hsl(var(--border))',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            cursor:         'pointer',
            flexShrink:     0,
          }}
          title="User"
        >
          <User size={14} style={{ color: 'hsl(var(--muted-foreground))' }} />
        </div>
      </div>
    </header>
  );
}
