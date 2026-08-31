'use client';

import { useLegendStore } from '@/store/legendStore';
import { useSessionStore } from '@/store/sessionStore';
import { useAnchorStore } from '@/store/anchorStore';
import { ChevronDown, ChevronUp, Bot, ArrowRight, Lightbulb, AlertTriangle } from 'lucide-react';
import { StatusBadge } from '@/components/ui/StatusBadge';

/**
 * LegendPlanPanel — shows Legend's task decomposition after a plan event.
 * Requirement: "Display Legend's task decomposition plan once received"
 *              "Show which anchors Legend assigned to which subtasks"
 */
export function LegendPlanPanel() {
  const { decomposedTasks, thoughts, planVisible, togglePlan, originalPrompt } = useLegendStore();
  const status  = useSessionStore((s) => s.status);
  const anchors = useAnchorStore((s) => s.anchors);

  if (!decomposedTasks.length && !thoughts.length) return null;

  return (
    <div
      style={{
        border:       '1px solid hsl(261,80%,30% / 0.4)',
        borderRadius: '14px',
        background:   'hsl(261,60%,8%)',
        overflow:     'hidden',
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
          padding:        '12px 16px',
          background:     'transparent',
          border:         'none',
          cursor:         'pointer',
          borderBottom:   planVisible ? '1px solid hsl(261,80%,20%)' : 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width:        8,
              height:       8,
              borderRadius: '50%',
              background:   status === 'running' ? 'hsl(261,80%,65%)' : 'hsl(142,70%,45%)',
              boxShadow:    status === 'running' ? '0 0 6px hsl(261,80%,65%)' : 'none',
            }}
            className={status === 'running' ? 'animate-pulse' : ''}
          />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'hsl(261,80%,80%)' }}>
            Legend Plan
          </span>
          <span style={{ fontSize: 11, color: 'hsl(261,50%,55%)' }}>
            {decomposedTasks.length} subtask{decomposedTasks.length !== 1 ? 's' : ''} assigned
          </span>
        </div>
        <div style={{ color: 'hsl(261,50%,55%)' }}>
          {planVisible ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </div>
      </button>

      {planVisible && (
        <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>

          {/* Legend thoughts (assumption / clarify / reasoning) */}
          {thoughts.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 4 }}>
              {thoughts.map((t) => (
                <div
                  key={t.id}
                  style={{
                    display:      'flex',
                    alignItems:   'flex-start',
                    gap:          8,
                    background:   t.type === 'warning' ? 'hsl(38,92%,55% / 0.08)' : 'hsl(261,60%,12%)',
                    border:       `1px solid ${t.type === 'warning' ? 'hsl(38,92%,55% / 0.3)' : 'hsl(261,50%,20%)'}`,
                    borderRadius: '8px',
                    padding:      '8px 10px',
                  }}
                >
                  {t.type === 'warning'
                    ? <AlertTriangle size={13} color="hsl(38,92%,60%)" style={{ flexShrink: 0, marginTop: 1 }} />
                    : <Lightbulb size={13} color="hsl(261,80%,65%)" style={{ flexShrink: 0, marginTop: 1 }} />
                  }
                  <span style={{ fontSize: 12, color: 'hsl(261,30%,75%)', lineHeight: 1.5 }}>
                    <strong style={{ color: 'hsl(261,80%,75%)', textTransform: 'capitalize' }}>{t.type}:</strong>{' '}
                    {t.message}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Subtask assignment rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {decomposedTasks.map((task, i) => {
              const anchor = anchors[task.anchorId];
              const accentColor = task.color ?? 'hsl(261,80%,60%)';

              return (
                <div
                  key={task.anchorId}
                  style={{
                    display:      'flex',
                    alignItems:   'flex-start',
                    gap:          12,
                    background:   'hsl(217,33%,9%)',
                    border:       `1px solid hsl(var(--border))`,
                    borderRadius: '10px',
                    padding:      '10px 12px',
                  }}
                >
                  {/* Step number */}
                  <div
                    style={{
                      width:          22,
                      height:         22,
                      borderRadius:   '50%',
                      background:     `${accentColor}20`,
                      border:         `1px solid ${accentColor}50`,
                      display:        'flex',
                      alignItems:     'center',
                      justifyContent: 'center',
                      fontSize:       10,
                      fontWeight:     700,
                      color:          accentColor,
                      flexShrink:     0,
                    }}
                  >
                    {i + 1}
                  </div>

                  {/* Arrow */}
                  <ArrowRight size={13} color="hsl(var(--muted-foreground))" style={{ flexShrink: 0, marginTop: 4 }} />

                  {/* Anchor identity */}
                  <div
                    style={{
                      display:    'flex',
                      alignItems: 'center',
                      gap:        6,
                      flexShrink: 0,
                      minWidth:   120,
                    }}
                  >
                    <div
                      style={{
                        background:   `${accentColor}20`,
                        border:       `1px solid ${accentColor}40`,
                        borderRadius: '6px',
                        padding:      '3px 5px',
                        display:      'flex',
                      }}
                    >
                      <Bot size={12} color={accentColor} />
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'white' }}>{task.persona}</div>
                      <div style={{ fontSize: 10, color: 'hsl(var(--muted-foreground))' }}>{task.model}</div>
                    </div>
                  </div>

                  {/* Task description */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', lineHeight: 1.5 }}>
                      {task.task}
                    </p>
                  </div>

                  {/* Live status from anchorStore */}
                  {anchor && (
                    <div style={{ flexShrink: 0 }}>
                      <StatusBadge status={anchor.status} size="sm" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
