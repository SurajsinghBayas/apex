'use client';

import { useLegendStore  } from '@/store/legendStore';
import { useSessionStore } from '@/store/sessionStore';
import { useAnchorStore  } from '@/store/anchorStore';
import { ChevronDown, ChevronUp, AlertTriangle, Lightbulb } from 'lucide-react';
import { TaskPlanCard } from './TaskPlanCard';

// LegendPlanPanel — shows Legend's task decomposition after a plan event.
// frontend.md §4.3 — task plan cards slide in from bottom one by one
export function LegendPlanPanel() {
  const { decomposedTasks, thoughts, planVisible, togglePlan } = useLegendStore();
  const status  = useSessionStore((s) => s.status);
  const anchors = useAnchorStore((s) => s.anchors);

  if (!decomposedTasks.length && !thoughts.length) return null;

  return (
    <div
      style={{
        border:       '1px solid hsl(var(--border))',
        borderRadius: '12px',
        background:   'hsl(var(--surface))',
        overflow:     'hidden',
        flexShrink:   0,
      }}
    >
      {/* Header — collapsible */}
      <button
        onClick={togglePlan}
        style={{
          width:          '100%',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          padding:        '10px 14px',
          background:     'transparent',
          border:         'none',
          cursor:         'pointer',
          borderBottom:   planVisible ? '1px solid hsl(var(--border-subtle))' : 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Live dot */}
          <span
            style={{
              width:        6,
              height:       6,
              borderRadius: '50%',
              background:   status === 'running'
                ? 'hsl(var(--primary))'
                : 'hsl(var(--status-done))',
              display:      'inline-block',
            }}
          />
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'hsl(var(--foreground))',
                fontFamily: 'var(--font-display)',
              }}
            >
              Assignments
            </span>
          <span
            style={{
              fontSize: 11,
              color: 'hsl(var(--muted-foreground))',
            }}
          >
            {decomposedTasks.length} assignment{decomposedTasks.length !== 1 ? 's' : ''}
          </span>
        </div>
        <span style={{ color: 'hsl(var(--muted-foreground))' }}>
          {planVisible ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </span>
      </button>

      {planVisible && (
        <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>

          {/* Legend thoughts (assumption / clarify / warning) */}
          {thoughts.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 4 }}>
              {thoughts.map((t) => (
                <div
                  key={t.id}
                  style={{
                    display:      'flex',
                    alignItems:   'flex-start',
                    gap:          8,
                    background:   t.type === 'warning'
                      ? 'hsl(var(--warning) / 0.1)'
                      : 'hsl(var(--raised))',
                    border:       `1px solid ${t.type === 'warning' ? 'hsl(var(--warning) / 0.3)' : 'hsl(var(--border-subtle))'}`,
                    borderRadius: '8px',
                    padding:      '8px 10px',
                  }}
                >
                  {t.type === 'warning'
                    ? <AlertTriangle size={12} color="hsl(var(--warning))" style={{ flexShrink: 0, marginTop: 1 }} />
                    : <Lightbulb     size={12} color="hsl(var(--muted-foreground))" style={{ flexShrink: 0, marginTop: 1 }} />
                  }
                  <span style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', lineHeight: 1.5 }}>
                    <strong style={{ color: 'hsl(var(--foreground))', textTransform: 'capitalize' }}>{t.type}:</strong>{' '}
                    {t.message}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Task plan cards — slide in per spec §7 */}
          {decomposedTasks.map((task, i) => {
            const anchor = anchors[task.anchorId];
            return (
              <TaskPlanCard
                key={task.anchorId}
                index={i}
                anchorId={task.anchorId}
                task={task.task}
                persona={task.persona}
                model={task.model}
                accentColor={task.color ?? 'hsl(var(--primary))'}
                status={anchor?.status ?? 'idle'}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
