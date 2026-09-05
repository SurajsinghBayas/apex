'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Crown, Plus, User } from 'lucide-react';

function ApexMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-label="Apex">
      <path d="M12 3L22 19H2L12 3Z" fill="none" stroke="hsl(38,92%,50%)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M7.5 14H16.5" stroke="hsl(38,92%,50%)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function usePageTitle() {
  const pathname = usePathname();
  if (pathname === '/dashboard') return 'Dashboard';
  if (pathname?.startsWith('/session/new')) return 'New Mission';
  if (pathname?.startsWith('/session/')) return 'Mission Control';
  if (pathname?.startsWith('/dashboard/anchors')) return 'Team';
  if (pathname?.startsWith('/audit')) return 'Audit Log';
  if (pathname?.startsWith('/settings/models')) return 'Models';
  if (pathname?.startsWith('/settings')) return 'Settings';
  return 'Apex';
}

export function Topbar() {
  const title = usePageTitle();

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 52,
        padding: '0 16px',
        borderBottom: '1px solid hsl(var(--border))',
        background: 'hsl(var(--card))',
        flexShrink: 0,
        zIndex: 20,
        gap: 12,
      }}
    >
      {/* Left */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <ApexMark size={20} />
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

        <span
          style={{
            fontSize: 16,
            fontWeight: 800,
            fontFamily: 'var(--font-display)',
            color: 'hsl(var(--foreground))',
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
                fontSize: 13,
                fontWeight: 500,
                color: 'hsl(var(--muted-foreground))',
                fontFamily: 'var(--font-display)',
              }}
            >
              {title}
            </span>
          </>
        )}
      </div>

      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* Captain chip */}
        <div
          className="captain-badge"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 12px',
            borderRadius: 100,
            fontSize: 11,
            fontWeight: 700,
            fontFamily: 'var(--font-mono)',
            letterSpacing: '0.04em',
          }}
        >
          <Crown size={12} />
          LEGEND ONLINE
        </div>

        <Link
          href="/session/new"
          id="topbar-new-session-btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '7px 14px',
            background: 'hsl(var(--primary))',
            border: 'none',
            borderRadius: 8,
            color: 'hsl(var(--primary-foreground))',
            fontWeight: 700,
            fontSize: 12,
            textDecoration: 'none',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'opacity 0.15s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.opacity = '0.85'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.opacity = '1'; }}
        >
          <Plus size={13} /> New Mission
        </Link>

        <div
          id="topbar-user-avatar"
          style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            background: 'hsl(var(--raised))',
            border: '1px solid hsl(var(--border))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
          title="User"
        >
          <User size={14} style={{ color: 'hsl(var(--muted-foreground))' }} />
        </div>
      </div>
    </header>
  );
}
