'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useSessionStore } from '@/store/sessionStore';
import { useAnchorStore  } from '@/store/anchorStore';
import { useLegendStore  } from '@/store/legendStore';
import { useUiStore      } from '@/store/uiStore';

/**
 * useSessionStream — Issue #15 §2.3
 * Populates sessionStore, anchorStore, AND legendStore from SSE events.
 * legendStore now tracks task decomposition (which anchor → which subtask).
 */
export function useSessionStream(prompt: string | null) {
  const esRef = useRef<EventSource | null>(null);

  // sessionStore
  const setStatus        = useSessionStore((s) => s.setStatus);
  const setLegendPlan    = useSessionStore((s) => s.setLegendPlan);
  const addLegendMessage = useSessionStore((s) => s.addLegendMessage);
  const setMergedOutput  = useSessionStore((s) => s.setMergedOutput);
  const addWarning       = useSessionStore((s) => s.addWarning);

  // anchorStore
  const initAnchors  = useAnchorStore((s) => s.initAnchors);
  const updateAnchor = useAnchorStore((s) => s.updateAnchor);
  const appendToken  = useAnchorStore((s) => s.appendToken);
  const resetAnchors = useAnchorStore((s) => s.resetAnchors);

  // legendStore — new dedicated store per issue spec
  const setPlan      = useLegendStore((s) => s.setPlan);
  const addThought   = useLegendStore((s) => s.addThought);
  const resetLegend  = useLegendStore((s) => s.resetLegend);

  // uiStore
  const addNotification = useUiStore((s) => s.addNotification);

  const connect = useCallback(
    (prompt: string) => {
      if (esRef.current) { esRef.current.close(); esRef.current = null; }

      resetAnchors();
      resetLegend();
      setStatus('planning');

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
      const url = backendUrl
        ? `${backendUrl}/session/stream?prompt=${encodeURIComponent(prompt)}`
        : `/api/mock-stream?prompt=${encodeURIComponent(prompt)}`;

      const es = new EventSource(url);
      esRef.current = es;

      es.onmessage = (raw) => {
        const event   = JSON.parse(raw.data);
        const eventId = raw.lastEventId ?? '';

        switch (event.type) {
          case 'status':
            if (event.status === 'planning') setStatus('planning');
            break;

          case 'plan': {
            // Initialize anchorStore with configs from the plan
            initAnchors(
              event.tasks.map((t: { anchorId: string; persona: string; model: string; color?: string; task: string }) => ({
                anchorId:     t.anchorId,
                name:         t.persona,
                persona:      t.persona,
                model:        t.model,
                color:        t.color,
                systemPrompt: t.task,
              }))
            );
            // Populate sessionStore plan (for React Flow graph)
            setLegendPlan(event.tasks);
            // Populate legendStore — task decomposition breakdown
            setPlan(prompt, event.tasks.map((t: { anchorId: string; persona: string; model: string; color?: string; task: string }) => ({
              anchorId:  t.anchorId,
              persona:   t.persona,
              model:     t.model,
              task:      t.task,
              color:     t.color,
              rationale: `Assigned ${t.persona} to handle the "${t.task.slice(0, 60)}..." portion of the task`,
            })));
            setStatus('running');
            break;
          }

          case 'assumption':
          case 'clarify':
            addLegendMessage({ type: event.type, message: event.message });
            addThought({ type: event.type, message: event.message });
            break;

          case 'token':
            // getState() pattern — called outside React (Issue #15 §3.6)
            appendToken(event.anchorId, event.token, eventId);
            break;

          case 'done':
            updateAnchor(event.anchorId, { status: 'done', output: event.output });
            break;

          case 'merged':
            setMergedOutput(event.output);
            setStatus('done');
            es.close();
            break;

          case 'error':
            if (event.anchorId) {
              updateAnchor(event.anchorId, { status: 'error', error: event.message });
            } else {
              setStatus('failed');
              addNotification({ type: 'error', title: 'Session failed', message: event.message ?? 'Unknown error' });
            }
            break;

          case 'handoff':
          case 'injection':
          case 'replan':
            addThought({ type: 'reasoning', message: event.message ?? event.type });
            break;

          case 'skipped':
            addWarning({ message: event.message ?? 'A task was skipped' });
            addThought({ type: 'warning', message: event.message ?? 'A task was skipped' });
            break;

          case 'warning':
            addWarning({ message: event.message });
            addThought({ type: 'warning', message: event.message });
            break;

          case 'heartbeat':
            break;
        }
      };

      es.onerror = () => setStatus('reconnecting');
    },
    [
      resetAnchors, resetLegend, setStatus, initAnchors, setLegendPlan, setPlan,
      addLegendMessage, addThought, appendToken, updateAnchor, setMergedOutput,
      addWarning, addNotification,
    ]
  );

  useEffect(() => {
    if (prompt) connect(prompt);
    return () => { esRef.current?.close(); esRef.current = null; };
  }, [prompt, connect]);

  return { connect };
}
