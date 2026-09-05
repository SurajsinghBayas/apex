'use client';

import Link from 'next/link';
import { Crown, Users, Play, ArrowRight, Zap } from 'lucide-react';

const MOCK_TEAMS = [
  { id: 'team-1', name: 'Content Lab',    anchors: 3, lastRun: '2h ago', missions: 12 },
  { id: 'team-2', name: 'Launch Squad',   anchors: 4, lastRun: '1d ago', missions: 5  },
  { id: 'team-3', name: 'Research Cell',  anchors: 2, lastRun: '3d ago', missions: 22 },
];

export default function DashboardPage() {
  return (
    <div style={{ padding: '28px 24px', maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 28, gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-display)', color: 'hsl(var(--foreground))', letterSpacing: '-0.02em', marginBottom: 4 }}>
            Teams
          </h1>
          <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
            {MOCK_TEAMS.length} team{MOCK_TEAMS.length !== 1 ? 's' : ''} · pick one to run a mission
          </p>
        </div>

        <Link
          href="/onboarding"
          id="dashboard-new-project-btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '9px 16px',
            background: 'hsl(var(--primary))',
            border: 'none',
            borderRadius: 8,
            color: 'hsl(var(--primary-foreground))',
            fontWeight: 700,
            fontSize: 12,
            textDecoration: 'none',
            cursor: 'pointer',
          }}
        >
          + New Team
        </Link>
      </div>

      {/* Team grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {MOCK_TEAMS.map((team) => (
          <div
            key={team.id}
            style={{
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: 14,
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              transition: 'border-color 0.15s',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'hsl(var(--border-strong))'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'hsl(var(--border))'; }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'hsl(var(--captain) / 0.1)',
                  border: '1px solid hsl(var(--captain) / 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'hsl(var(--captain))',
                  flexShrink: 0,
                }}
              >
                <Crown size={16} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'hsl(var(--foreground))' }}>
                  {team.name}
                </div>
                <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
                  Legend + {team.anchors} anchors
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 14, fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Users size={11} /> {team.anchors} anchors
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Zap size={11} /> {team.missions} missions
              </span>
              <span>Last run {team.lastRun}</span>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <Link
                href={`/session/new?projectId=${team.id}`}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 5,
                  padding: '8px',
                  background: 'hsl(var(--primary))',
                  border: 'none',
                  borderRadius: 7,
                  color: 'hsl(var(--primary-foreground))',
                  fontWeight: 700,
                  fontSize: 12,
                  textDecoration: 'none',
                  cursor: 'pointer',
                }}
              >
                <Play size={11} fill="currentColor" /> Run mission
              </Link>
              <Link
                href="/dashboard/anchors"
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 5,
                  padding: '8px',
                  background: 'hsl(var(--raised))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 7,
                  color: 'hsl(var(--muted-foreground))',
                  fontWeight: 600,
                  fontSize: 12,
                  textDecoration: 'none',
                  cursor: 'pointer',
                }}
              >
                View team
              </Link>
            </div>
          </div>
        ))}

        {/* New team card */}
        <Link
          href="/onboarding"
          style={{
            background: 'transparent',
            border: '1px dashed hsl(var(--border))',
            borderRadius: 14,
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            cursor: 'pointer',
            textDecoration: 'none',
            minHeight: 160,
            transition: 'border-color 0.15s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'hsl(var(--captain) / 0.4)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'hsl(var(--border))'; }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: 'hsl(var(--raised))',
              border: '1px solid hsl(var(--border))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'hsl(var(--muted-foreground))',
              fontSize: 20,
            }}
          >
            +
          </div>
          <span style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
            New Team
          </span>
        </Link>
      </div>

      {/* Quick links */}
      <div style={{ marginTop: 40, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <QuickLink href="/session/new" label="→ Start a new mission" />
        <QuickLink href="/dashboard/anchors" label="→ Manage anchors" />
        <QuickLink href="/settings/models" label="→ Configure models" />
        <QuickLink href="/audit" label="→ View audit log" />
      </div>
    </div>
  );
}

function QuickLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      style={{
        fontSize: 11,
        color: 'hsl(var(--muted-foreground))',
        textDecoration: 'none',
        fontFamily: 'var(--font-mono)',
        transition: 'color 0.15s',
        padding: '4px 0',
        display: 'flex',
        alignItems: 'center',
        gap: 4,
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'hsl(var(--captain))'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'hsl(var(--muted-foreground))'; }}
    >
      {label} <ArrowRight size={10} />
    </Link>
  );
}
