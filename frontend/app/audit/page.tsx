'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Filter } from 'lucide-react';

/* ─── Types ───────────────────────────────────────────── */
interface AuditEntry {
  id:        string;
  timestamp: string;
  sessionId: string;
  action:    string;
  agent:     string;
  payload:   object;
  user:      string;
}

/* ─── Mock data ──────────────────────────────────────── */
const MOCK_ENTRIES: AuditEntry[] = [
  {
    id:        'evt-001',
    timestamp: '2026-09-02T08:10:42.123Z',
    sessionId: 'sess-abc123de',
    action:    'session.start',
    agent:     'legend',
    payload:   { userInput: 'Analyse the AI market', anchors: ['researcher', 'writer'] },
    user:      'pratik@apex.ai',
  },
  {
    id:        'evt-002',
    timestamp: '2026-09-02T08:10:44.500Z',
    sessionId: 'sess-abc123de',
    action:    'anchor.task_assigned',
    agent:     'researcher',
    payload:   { task: 'Find recent AI market research reports', model: 'claude-3-5-sonnet-20241022' },
    user:      'legend',
  },
  {
    id:        'evt-003',
    timestamp: '2026-09-02T08:10:44.800Z',
    sessionId: 'sess-abc123de',
    action:    'anchor.task_assigned',
    agent:     'writer',
    payload:   { task: 'Draft a comprehensive market analysis post', model: 'gpt-4o' },
    user:      'legend',
  },
  {
    id:        'evt-004',
    timestamp: '2026-09-02T08:12:18.001Z',
    sessionId: 'sess-abc123de',
    action:    'anchor.done',
    agent:     'researcher',
    payload:   { tokensUsed: 3412, durationMs: 93501 },
    user:      'researcher',
  },
  {
    id:        'evt-005',
    timestamp: '2026-09-02T08:14:02.882Z',
    sessionId: 'sess-abc123de',
    action:    'anchor.done',
    agent:     'writer',
    payload:   { tokensUsed: 5891, durationMs: 197882 },
    user:      'writer',
  },
  {
    id:        'evt-006',
    timestamp: '2026-09-02T08:14:05.001Z',
    sessionId: 'sess-abc123de',
    action:    'session.merged',
    agent:     'legend',
    payload:   { strategy: 'sequential', totalTokens: 9303, totalCostUsd: 0.0278 },
    user:      'legend',
  },
  {
    id:        'evt-007',
    timestamp: '2026-09-02T07:45:00.000Z',
    sessionId: 'sess-f9a84b12',
    action:    'user.context_inject',
    agent:     'coder',
    payload:   { content: 'Focus on Python async patterns', injectedBy: 'pratik@apex.ai' },
    user:      'pratik@apex.ai',
  },
  {
    id:        'evt-008',
    timestamp: '2026-09-02T07:46:12.303Z',
    sessionId: 'sess-f9a84b12',
    action:    'anchor.error',
    agent:     'coder',
    payload:   { error: 'Model timeout after 120s', retryable: true },
    user:      'system',
  },
];

/* ─── Action badge ───────────────────────────────────── */
const ACTION_COLORS: Record<string, { bg: string; border: string; fg: string }> = {
  'session.start':        { bg: 'hsl(var(--indigo) / 0.12)',  border: '1px solid hsl(var(--indigo) / 0.3)',  fg: 'hsl(var(--indigo))' },
  'session.merged':       { bg: 'hsl(var(--green) / 0.12)',   border: '1px solid hsl(var(--green) / 0.3)',   fg: 'hsl(var(--green))' },
  'anchor.task_assigned': { bg: 'hsl(var(--primary) / 0.12)', border: '1px solid hsl(var(--primary) / 0.3)', fg: 'hsl(var(--primary))' },
  'anchor.done':          { bg: 'hsl(var(--green) / 0.12)',   border: '1px solid hsl(var(--green) / 0.3)',   fg: 'hsl(var(--green))' },
  'anchor.error':         { bg: 'hsl(var(--red) / 0.12)',     border: '1px solid hsl(var(--red) / 0.3)',     fg: 'hsl(var(--red))' },
  'user.context_inject':  { bg: 'hsl(var(--amber) / 0.12)',   border: '1px solid hsl(var(--amber) / 0.3)',   fg: 'hsl(var(--amber))' },
};

function ActionBadge({ action }: { action: string }) {
  const c = ACTION_COLORS[action] ?? { bg: 'hsl(var(--raised))', border: '1px solid hsl(var(--border))', fg: 'hsl(var(--muted-foreground))' };
  return (
    <span
      style={{
        display:      'inline-block',
        padding:      '2px 8px',
        borderRadius: '4px',
        background:   c.bg,
        border:       c.border,
        color:        c.fg,
        fontSize:     10,
        fontWeight:   700,
        fontFamily:   'var(--font-mono)',
        whiteSpace:   'nowrap',
      }}
    >
      {action}
    </span>
  );
}

/* ─── Row ────────────────────────────────────────────── */
function AuditRow({ entry }: { entry: AuditEntry }) {
  const [expanded, setExpanded] = useState(false);

  const ts = new Date(entry.timestamp);
  const dateStr = ts.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const timeStr = ts.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <>
      <div
        title="Click to expand payload"
        style={{
          display:             'grid',
          gridTemplateColumns: '160px 110px 1fr 100px 140px 24px',
          gap:                 0,
          padding:             '11px 16px',
          alignItems:          'center',
          cursor:              'pointer',
          transition:          'background 0.15s ease',
          borderBottom:        '1px solid hsl(var(--border-subtle))',
        }}
        onClick={() => setExpanded((v) => !v)}
        onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'hsl(var(--hover))'; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}
      >
        {/* Timestamp */}
        <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'hsl(var(--muted-foreground))' }}>
          {dateStr} <span style={{ opacity: 0.7 }}>{timeStr}</span>
        </span>

        {/* Session ID — JetBrains Mono, teal */}
        <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'hsl(var(--teal))', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {entry.sessionId}
        </span>

        {/* Action */}
        <span><ActionBadge action={entry.action} /></span>

        {/* Agent */}
        <span style={{ fontSize: 11, color: 'hsl(var(--foreground))', fontFamily: 'var(--font-mono)' }}>
          {entry.agent}
        </span>

        {/* User */}
        <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'hsl(var(--muted-foreground))', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {entry.user}
        </span>

        {/* Expand */}
        <span
          title="Click to expand payload"
          style={{
            color:          expanded ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
            display:        'flex',
            justifyContent: 'flex-end',
            alignItems:     'center',
            transition:     'color 0.15s',
          }}
        >
          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </span>
      </div>

      {/* Expanded JSON payload */}
      {expanded && (
        <div
          className="animate-fade-in"
          style={{
            padding:    '0 16px 12px 16px',
            borderBottom: '1px solid hsl(var(--border))',
          }}
        >
          <pre
            style={{
              background:   'hsl(var(--surface))',
              border:       '1px solid hsl(var(--border-subtle))',
              borderRadius: '6px',
              padding:      '12px',
              fontSize:     11,
              fontFamily:   'var(--font-mono)',
              color:        'hsl(var(--foreground))',
              overflow:     'auto',
              margin:       0,
              lineHeight:   1.6,
            }}
          >
            {JSON.stringify(entry.payload, null, 2)}
          </pre>
        </div>
      )}
    </>
  );
}

/* ─── Page ────────────────────────────────────────────── */
export default function AuditPage() {
  const [filterAction,  setFilterAction]  = useState('');
  const [filterSession, setFilterSession] = useState('');
  const [filterAgent,   setFilterAgent]   = useState('');

  const filtered = MOCK_ENTRIES.filter((e) => {
    if (filterAction  && !e.action.includes(filterAction))        return false;
    if (filterSession && !e.sessionId.includes(filterSession))    return false;
    if (filterAgent   && !e.agent.includes(filterAgent))          return false;
    return true;
  });

  const uniqueActions  = [...new Set(MOCK_ENTRIES.map((e) => e.action))];
  const uniqueAgents   = [...new Set(MOCK_ENTRIES.map((e) => e.agent))];
  const uniqueSessions = [...new Set(MOCK_ENTRIES.map((e) => e.sessionId))];

  return (
    <div style={{ padding: '28px 24px', maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1
          style={{
            fontSize:      20,
            fontWeight:    800,
            fontFamily:    'var(--font-display)',
            color:         'hsl(var(--foreground))',
            letterSpacing: '-0.02em',
            marginBottom:  4,
          }}
        >
          Audit Log
        </h1>
        <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
          {filtered.length} events · click a row to expand the full payload
        </p>
      </div>

      {/* Filters */}
      <div
        style={{
          display:      'flex',
          gap:          10,
          marginBottom: 16,
          flexWrap:     'wrap',
          alignItems:   'center',
        }}
      >
        <Filter size={13} style={{ color: 'hsl(var(--muted-foreground))', flexShrink: 0 }} />

        <select
          id="audit-filter-action"
          value={filterAction}
          onChange={(e) => setFilterAction((e.target as HTMLSelectElement).value)}
          style={filterSelectStyle}
        >
          <option value="">All actions</option>
          {uniqueActions.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>

        <select
          id="audit-filter-session"
          value={filterSession}
          onChange={(e) => setFilterSession((e.target as HTMLSelectElement).value)}
          style={filterSelectStyle}
        >
          <option value="">All sessions</option>
          {uniqueSessions.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>

        <select
          id="audit-filter-agent"
          value={filterAgent}
          onChange={(e) => setFilterAgent((e.target as HTMLSelectElement).value)}
          style={filterSelectStyle}
        >
          <option value="">All agents</option>
          {uniqueAgents.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>

        {(filterAction || filterSession || filterAgent) && (
          <button
            onClick={() => { setFilterAction(''); setFilterSession(''); setFilterAgent(''); }}
            style={{
              background: 'transparent',
              border: '1px solid hsl(var(--border))',
              borderRadius: '6px',
              padding: '5px 10px',
              fontSize: 11,
              color: 'hsl(var(--muted-foreground))',
              cursor: 'pointer',
              fontFamily: 'var(--font-mono)',
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Table */}
      <div
        style={{
          background:   'hsl(var(--card))',
          border:       '1px solid hsl(var(--border))',
          borderRadius: '10px',
          overflow:     'hidden',
        }}
      >
        {/* Header row */}
        <div
          style={{
            display:      'grid',
            gridTemplateColumns: '160px 110px 1fr 100px 140px 24px',
            gap:          0,
            padding:      '9px 16px',
            borderBottom: '1px solid hsl(var(--border))',
            fontSize:     10,
            fontWeight:   700,
            letterSpacing: '0.08em',
            color:        'hsl(var(--muted-foreground))',
            textTransform: 'uppercase',
            fontFamily:   'var(--font-mono)',
          }}
        >
          <span>Timestamp</span>
          <span>Session</span>
          <span>Action</span>
          <span>Agent</span>
          <span>User</span>
          <span />
        </div>

        {/* Rows */}
        {filtered.length > 0 ? (
          filtered.map((entry) => <AuditRow key={entry.id} entry={entry} />)
        ) : (
          <div style={{ padding: '40px', textAlign: 'center', fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>
            No events match the current filters.
          </div>
        )}
      </div>
    </div>
  );
}

const filterSelectStyle: React.CSSProperties = {
  background:   'hsl(var(--card))',
  border:       '1px solid hsl(var(--border))',
  borderRadius: '6px',
  padding:      '5px 10px',
  fontSize:     11,
  color:        'hsl(var(--foreground))',
  fontFamily:   'var(--font-mono)',
  outline:      'none',
  cursor:       'pointer',
};
