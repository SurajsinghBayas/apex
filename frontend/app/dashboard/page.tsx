'use client';

import Link from 'next/link';
import { Clock, Bot, Play, MoreHorizontal, TrendingUp } from 'lucide-react';

/* ─── Mock data — replace with API when backend is wired ─── */
const MOCK_PROJECTS = [
  {
    id:      'proj-1',
    name:    'Content Research',
    agents:  3,
    lastRun: '2h ago',
    sessions: 12,
    activity: [2, 5, 3, 8, 6, 9, 4],   // sparkline data
  },
  {
    id:      'proj-2',
    name:    'API Design Review',
    agents:  2,
    lastRun: '1d ago',
    sessions: 5,
    activity: [1, 2, 1, 3, 2, 1, 2],
  },
  {
    id:      'proj-3',
    name:    'Market Analysis',
    agents:  4,
    lastRun: '3d ago',
    sessions: 22,
    activity: [4, 7, 5, 9, 11, 8, 12],
  },
];

/* ─── Mini sparkline ────────────────────────────────────── */
function Sparkline({ data, color = 'hsl(38,92%,50%)' }: { data: number[]; color?: string }) {
  const max  = Math.max(...data);
  const w    = 64;
  const h    = 24;
  const step = w / (data.length - 1);

  const points = data
    .map((v, i) => `${i * step},${h - (v / max) * h}`)
    .join(' ');

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible' }}>
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        points={points}
        opacity={0.8}
      />
    </svg>
  );
}

/* ─── Project card ────────────────────────────────────── */
function ProjectCard({
  id, name, agents, lastRun, sessions, activity,
}: typeof MOCK_PROJECTS[0]) {
  return (
    <div
      style={{
        background:    'hsl(var(--card))',
        border:        '1px solid hsl(var(--border))',
        borderRadius:  '12px',
        padding:       '18px',
        display:       'flex',
        flexDirection: 'column',
        gap:           12,
        cursor:        'pointer',
        transition:    'border-color 0.15s',
        position:      'relative',
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'hsl(var(--border-strong))'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'hsl(var(--border))'; }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <h3
          style={{
            fontSize:   14,
            fontWeight: 700,
            color:      'hsl(var(--foreground))',
            fontFamily: 'var(--font-display)',
          }}
        >
          {name}
        </h3>
        <button
          style={{
            background:   'transparent',
            border:       'none',
            cursor:       'pointer',
            color:        'hsl(var(--muted-foreground))',
            padding:      '2px',
            display:      'flex',
            borderRadius: '4px',
          }}
          aria-label="Project menu"
        >
          <MoreHorizontal size={15} />
        </button>
      </div>

      {/* Metadata row */}
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
          <Bot size={11} /> {agents} agent{agents !== 1 ? 's' : ''}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
          <Clock size={11} /> {lastRun}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
          <TrendingUp size={11} /> {sessions} sessions
        </span>
      </div>

      {/* Sparkline */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', opacity: 0.7 }}>
        <Sparkline data={activity} />
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8 }}>
        <Link
          href={`/session/new?projectId=${id}`}
          style={{
            flex:           1,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            gap:            4,
            padding:        '7px',
            background:     'hsl(var(--primary))',
            border:         'none',
            borderRadius:   '6px',
            color:          'hsl(var(--primary-foreground))',
            fontWeight:     600,
            fontSize:       11,
            textDecoration: 'none',
            cursor:         'pointer',
            transition:     'opacity 0.15s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.opacity = '0.85'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.opacity = '1'; }}
        >
          <Play size={10} fill="currentColor" /> Run
        </Link>
        <Link
          href={`/audit?projectId=${id}`}
          style={{
            flex:           1,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            gap:            4,
            padding:        '7px',
            background:     'hsl(var(--raised))',
            border:         '1px solid hsl(var(--border))',
            borderRadius:   '6px',
            color:          'hsl(var(--muted-foreground))',
            fontWeight:     500,
            fontSize:       11,
            textDecoration: 'none',
            cursor:         'pointer',
            transition:     'all 0.15s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'hsl(var(--foreground))'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'hsl(var(--muted-foreground))'; }}
        >
          Sessions
        </Link>
      </div>
    </div>
  );
}

/* ─── New Project CTA card ───────────────────────────── */
function NewProjectCard() {
  return (
    <Link
      href="/onboarding"
      style={{
        background:     'transparent',
        border:         '1px dashed hsl(var(--border))',
        borderRadius:   '12px',
        padding:        '18px',
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        gap:            10,
        cursor:         'pointer',
        textDecoration: 'none',
        minHeight:      140,
        transition:     'border-color 0.15s',
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'hsl(var(--primary) / 0.4)'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'hsl(var(--border))'; }}
    >
      <div
        style={{
          width:          36,
          height:         36,
          borderRadius:   '8px',
          background:     'hsl(var(--raised))',
          border:         '1px solid hsl(var(--border))',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          color:          'hsl(var(--muted-foreground))',
          fontSize:       20,
        }}
      >
        +
      </div>
      <span style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
        New Project
      </span>
    </Link>
  );
}

/* ─── Page ─────────────────────────────────────────── */
export default function DashboardPage() {
  return (
    <div style={{ padding: '28px 24px', maxWidth: 1200 }}>
      {/* Header */}
      <div
        style={{
          display:        'flex',
          alignItems:     'baseline',
          justifyContent: 'space-between',
          marginBottom:   28,
          gap:            12,
        }}
      >
        <div>
          <h1
            style={{
              fontSize:      22,
              fontWeight:    800,
              fontFamily:    'var(--font-display)',
              color:         'hsl(var(--foreground))',
              letterSpacing: '-0.02em',
              marginBottom:  4,
            }}
          >
            Projects
          </h1>
          <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
            {MOCK_PROJECTS.length} project{MOCK_PROJECTS.length !== 1 ? 's' : ''} · select one to run a session
          </p>
        </div>

        <Link
          href="/onboarding"
          id="dashboard-new-project-btn"
          style={{
            display:        'flex',
            alignItems:     'center',
            gap:            6,
            padding:        '8px 16px',
            background:     'hsl(var(--primary))',
            border:         'none',
            borderRadius:   '8px',
            color:          'hsl(var(--primary-foreground))',
            fontWeight:     600,
            fontSize:       12,
            textDecoration: 'none',
            cursor:         'pointer',
          }}
        >
          + New Project
        </Link>
      </div>

      {/* Project grid */}
      <div
        style={{
          display:             'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
          gap:                 16,
        }}
      >
        {MOCK_PROJECTS.map((project) => (
          <ProjectCard key={project.id} {...project} />
        ))}
        <NewProjectCard />
      </div>

      {/* Quick links */}
      <div style={{ marginTop: 40, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <QuickLink href="/session/new" label="→ Start a new session" />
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
        fontSize:       11,
        color:          'hsl(var(--muted-foreground))',
        textDecoration: 'none',
        fontFamily:     'var(--font-mono)',
        transition:     'color 0.15s',
        padding:        '4px 0',
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'hsl(var(--primary))'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'hsl(var(--muted-foreground))'; }}
    >
      {label}
    </Link>
  );
}
