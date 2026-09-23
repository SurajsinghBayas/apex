'use client';

import Link from 'next/link';
import { Crown, Users, Play, FolderOpen } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState  } from '@/components/shared/EmptyState';

const MOCK_TEAMS = [
  { id: 'team-1', name: 'Content Lab',   anchors: 3, lastRun: '2h ago' },
  { id: 'team-2', name: 'Launch Squad',  anchors: 4, lastRun: '1d ago' },
  { id: 'team-3', name: 'Research Cell', anchors: 2, lastRun: '3d ago' },
];

export default function ProjectsPage() {
  const hasTeams = MOCK_TEAMS.length > 0;

  return (
    <div style={{ padding: '28px 28px 40px' }}>
      <PageHeader
        title="Teams"
        subtitle={hasTeams ? `${MOCK_TEAMS.length} team${MOCK_TEAMS.length !== 1 ? 's' : ''}` : undefined}
        action={
          <Link
            href="/onboarding"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 16px',
              background: 'hsl(var(--primary))',
              border: 'none',
              borderRadius: 8,
              color: 'hsl(var(--primary-foreground))',
              fontWeight: 600,
              fontSize: 13,
              textDecoration: 'none',
              cursor: 'pointer',
              transition: 'background 0.15s',
            }}
          >
            + New Team
          </Link>
        }
      />

      {hasTeams ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 16,
          }}
        >
          {MOCK_TEAMS.map((team) => (
            <TeamCard key={team.id} {...team} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FolderOpen}
          headline="No teams yet"
          description="Open a classroom to seat your students and start lessons."
          action={
            <Link
              href="/onboarding"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                background: 'hsl(var(--primary))',
                border: 'none',
                borderRadius: 8,
                color: 'hsl(var(--primary-foreground))',
                fontWeight: 600,
                fontSize: 13,
                textDecoration: 'none',
                cursor: 'pointer',
              }}
            >
              + Create your first team
            </Link>
          }
        />
      )}
    </div>
  );
}

function TeamCard({
  name,
  anchors,
  lastRun,
}: {
  name: string;
  anchors: number;
  lastRun: string;
}) {
  return (
    <div
      style={{
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 12,
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        cursor: 'pointer',
        transition: 'border-color 0.15s',
        position: 'relative',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = 'hsl(var(--border-strong))';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = 'hsl(var(--border))';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 9,
            background: 'hsl(var(--captain) / 0.1)',
            border: '1px solid hsl(var(--captain) / 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'hsl(var(--captain))',
            flexShrink: 0,
          }}
        >
          <Crown size={15} />
        </div>
        <div style={{ minWidth: 0 }}>
          <h3
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: 'hsl(var(--foreground))',
              fontFamily: 'var(--font-display)',
            }}
          >
            {name}
          </h3>
          <p style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
            Teacher + {anchors} student{anchors !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 14, fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <Users size={12} /> {anchors} student{anchors !== 1 ? 's' : ''}
        </span>
        <span>Last run {lastRun}</span>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <Link
          href="/session/new"
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            padding: '7px',
            background: 'hsl(var(--primary))',
            border: 'none',
            borderRadius: 6,
            color: 'hsl(var(--primary-foreground))',
            fontWeight: 600,
            fontSize: 12,
            textDecoration: 'none',
            cursor: 'pointer',
          }}
        >
          <Play size={11} fill="currentColor" /> Start class
        </Link>
        <Link
          href="/dashboard/anchors"
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            padding: '7px',
            background: 'hsl(var(--surface))',
            border: '1px solid hsl(var(--border))',
            borderRadius: 6,
            color: 'hsl(var(--muted-foreground))',
            fontWeight: 500,
            fontSize: 12,
            textDecoration: 'none',
            cursor: 'pointer',
          }}
        >
          View team
        </Link>
      </div>
    </div>
  );
}
