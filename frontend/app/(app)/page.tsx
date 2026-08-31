import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, Bot, Play, MoreHorizontal, FolderOpen } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState  } from '@/components/shared/EmptyState';

export const metadata: Metadata = {
  title: 'Projects — Apex',
  description: 'Manage your AI agent projects',
};

// Mocked project data — replace with API call when backend integration is ready
const MOCK_PROJECTS = [
  {
    id:        'proj-1',
    name:      'Content Research',
    agents:    3,
    lastRun:   '2h ago',
  },
  {
    id:        'proj-2',
    name:      'API Design Review',
    agents:    2,
    lastRun:   '1d ago',
  },
  {
    id:        'proj-3',
    name:      'Market Analysis',
    agents:    4,
    lastRun:   '3d ago',
  },
];

// Projects Home — frontend.md §4.2
export default function ProjectsPage() {
  const hasProjects = MOCK_PROJECTS.length > 0;

  return (
    <div style={{ padding: '28px 28px 40px' }}>
      <PageHeader
        title="Projects"
        subtitle={hasProjects ? `${MOCK_PROJECTS.length} project${MOCK_PROJECTS.length !== 1 ? 's' : ''}` : undefined}
        action={
          <Link
            href="/onboarding"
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
              fontSize:       13,
              textDecoration: 'none',
              cursor:         'pointer',
              transition:     'background 0.15s',
            }}
          >
            + New Project
          </Link>
        }
      />

      {hasProjects ? (
        /* Project grid — 2 cols desktop, 1 mobile */
        <div
          style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap:                 16,
          }}
        >
          {MOCK_PROJECTS.map((project) => (
            <ProjectCard key={project.id} {...project} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FolderOpen}
          headline="No projects yet"
          description="Create a project to organise your agents and run tasks."
          action={
            <Link
              href="/onboarding"
              style={{
                display:        'inline-flex',
                alignItems:     'center',
                gap:            6,
                padding:        '8px 16px',
                background:     'hsl(var(--primary))',
                border:         'none',
                borderRadius:   '8px',
                color:          'hsl(var(--primary-foreground))',
                fontWeight:     600,
                fontSize:       13,
                textDecoration: 'none',
                cursor:         'pointer',
              }}
            >
              + Create your first project
            </Link>
          }
        />
      )}
    </div>
  );
}

// ProjectCard — frontend.md §4.2
function ProjectCard({
  id,
  name,
  agents,
  lastRun,
}: {
  id: string;
  name: string;
  agents: number;
  lastRun: string;
}) {
  return (
    <div
      style={{
        background:   'hsl(var(--card))',
        border:       '1px solid hsl(var(--border))',
        borderRadius: '12px',
        padding:      '16px',
        display:      'flex',
        flexDirection: 'column',
        gap:          12,
        cursor:       'pointer',
        transition:   'border-color 0.15s',
        position:     'relative',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = 'hsl(var(--border-strong))';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = 'hsl(var(--border))';
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <h3
          style={{
            fontSize:   15,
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
        >
          <MoreHorizontal size={16} />
        </button>
      </div>

      {/* Metadata */}
      <div style={{ display: 'flex', gap: 14 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
          <Bot size={12} /> {agents} agent{agents !== 1 ? 's' : ''}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
          <Clock size={12} /> Last run {lastRun}
        </span>
      </div>

      {/* Actions — appear on hover */}
      <div style={{ display: 'flex', gap: 8 }}>
        <Link
          href={`/dashboard`}
          style={{
            flex:           1,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            gap:            5,
            padding:        '7px',
            background:     'hsl(var(--primary))',
            border:         'none',
            borderRadius:   '6px',
            color:          'hsl(var(--primary-foreground))',
            fontWeight:     600,
            fontSize:       12,
            textDecoration: 'none',
            cursor:         'pointer',
          }}
        >
          <Play size={11} fill="currentColor" /> Run
        </Link>
        <Link
          href={`/dashboard`}
          style={{
            flex:           1,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            gap:            5,
            padding:        '7px',
            background:     'hsl(var(--surface))',
            border:         '1px solid hsl(var(--border))',
            borderRadius:   '6px',
            color:          'hsl(var(--muted-foreground))',
            fontWeight:     500,
            fontSize:       12,
            textDecoration: 'none',
            cursor:         'pointer',
          }}
        >
          Sessions
        </Link>
      </div>
    </div>
  );
}
