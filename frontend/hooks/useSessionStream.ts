'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useSessionStore } from '@/store/sessionStore';
import { useAnchorStore  } from '@/store/anchorStore';
import { useLegendStore  } from '@/store/legendStore';
import { useUiStore      } from '@/store/uiStore';
import { getToken } from '@/lib/auth';
import { api, apiBase } from '@/lib/api';

interface PlanTask {
  anchorId: string;
  persona: string;
  role?: string;
  model: string;
  provider?: string;
  color?: string;
  task?: string;
  description?: string;
  title?: string;
  dependsOn?: string[];
}

/**
 * Subscribes to a live backend session:
 *   GET /session/:id/stream?token=…  (EventSource can't send headers)
 * Backend event protocol: plan / token / done / merged / clarify /
 * assumption / warning / handoff / injection / replan / skipped / heartbeat.
 */
export function useSessionStream(sessionId: string | null) {
  const esRef = useRef<EventSource | null>(null);

  const setStatus        = useSessionStore((s) => s.setStatus);
  const setLegendPlan    = useSessionStore((s) => s.setLegendPlan);
  const addLegendMessage = useSessionStore((s) => s.addLegendMessage);
  const setMergedOutput  = useSessionStore((s) => s.setMergedOutput);
  const addWarning       = useSessionStore((s) => s.addWarning);

  const initAnchors  = useAnchorStore((s) => s.initAnchors);
  const updateAnchor = useAnchorStore((s) => s.updateAnchor);
  const appendToken  = useAnchorStore((s) => s.appendToken);
  const resetAnchors = useAnchorStore((s) => s.resetAnchors);

  const setPlan      = useLegendStore((s) => s.setPlan);
  const addThought   = useLegendStore((s) => s.addThought);
  const resetLegend  = useLegendStore((s) => s.resetLegend);

  const addNotification = useUiStore((s) => s.addNotification);

  useEffect(() => {
    if (!sessionId || sessionId.startsWith('demo-')) return;
    const token = getToken();
    if (!token) {
      setStatus('failed');
      addNotification({ type: 'error', title: 'Hall pass needed', message: 'Sign in to watch this class.' });
      return;
    }

    resetAnchors();
    resetLegend();
    setStatus('planning');

    const es = new EventSource(
      `${apiBase()}/session/${sessionId}/stream?token=${encodeURIComponent(token)}`
    );
    esRef.current = es;

    es.onmessage = (raw) => {
      let event: Record<string, unknown>;
      try {
        event = JSON.parse(raw.data);
      } catch {
        return;
      }
      const eventId = (raw as MessageEvent).lastEventId ?? '';
      const str = (v: unknown) => (typeof v === 'string' ? v : '');
      const msg = str(event.message ?? event.text ?? event.question);

      switch (event.type) {
        case 'plan': {
          const tasks = (event.tasks as PlanTask[]) ?? [];
          initAnchors(
            tasks.map((t) => ({
              anchorId: t.anchorId,
              name: t.persona,
              persona: t.persona,
              model: t.model,
              provider: t.provider,
              color: t.color,
              systemPrompt: t.description ?? t.task ?? '',
            }))
          );
          setLegendPlan(
            tasks.map((t) => ({
              anchorId: t.anchorId,
              persona: t.persona,
              model: t.model,
              provider: t.provider,
              task: t.description ?? t.task ?? t.title ?? '',
              dependsOn: t.dependsOn,
            }))
          );
          setPlan(
            '',
            tasks.map((t) => ({
              anchorId: t.anchorId,
              persona: t.persona,
              model: t.model,
              provider: t.provider,
              task: t.description ?? t.task ?? t.title ?? '',
              color: t.color,
              rationale: `${t.persona} takes the "${(t.description ?? t.task ?? '').slice(0, 60)}…" part of the lesson`,
            }))
          );
          setStatus('running');
          break;
        }

        case 'assumption':
        case 'clarify':
          if (event.type === 'clarify') setStatus('awaiting_clarification');
          addLegendMessage({ type: event.type as 'assumption' | 'clarify', message: msg });
          addThought({ type: event.type as 'assumption' | 'clarify', message: msg });
          break;

        case 'token':
          appendToken(str(event.anchorId), str(event.token), eventId);
          break;

        case 'done':
          updateAnchor(str(event.anchorId), { status: 'done', output: str(event.output) });
          break;

        case 'merged':
          setMergedOutput(str(event.output));
          setStatus('done');
          es.close();
          break;

        case 'error':
          if (event.anchorId) {
            updateAnchor(str(event.anchorId), { status: 'error', error: msg });
          } else {
            setStatus('failed');
            addNotification({ type: 'error', title: 'Class failed', message: msg || 'Unknown error' });
          }
          break;

        case 'handoff':
        case 'injection':
        case 'replan':
          addThought({ type: 'reasoning', message: msg || str(event.type) });
          break;

        case 'skipped':
          addWarning({ message: msg || 'A task was skipped' });
          addThought({ type: 'warning', message: msg || 'A task was skipped' });
          break;

        case 'warning':
          addWarning({ message: msg });
          addThought({ type: 'warning', message: msg });
          break;

        case 'heartbeat':
          break;
      }
    };

    es.onerror = () => setStatus('reconnecting');

    return () => {
      es.close();
      esRef.current = null;
    };
  }, [
    sessionId,
    resetAnchors, resetLegend, setStatus, initAnchors, setLegendPlan, setPlan,
    addLegendMessage, addThought, appendToken, updateAnchor, setMergedOutput,
    addWarning, addNotification,
  ]);

  return {};
}

/**
 * Starts a real class: ensures a homeroom project exists, POSTs
 * /session/start, and returns the new session id. Throws with a
 * human-readable message on failure — no silent demo fallback.
 */
export function useStartClass() {
  const setStatus = useSessionStore((s) => s.setStatus);
  const setSessionId = useSessionStore((s) => s.setSessionId);
  const reset = useSessionStore((s) => s.reset);
  const resetAnchors = useAnchorStore((s) => s.resetAnchors);
  const resetLegend = useLegendStore((s) => s.resetLegend);
  const addNotification = useUiStore((s) => s.addNotification);

  return useCallback(
    async (prompt: string): Promise<string> => {
      reset();
      resetAnchors();
      resetLegend();
      setStatus('planning');
      try {
        const project = await api.projects.ensureDefault();
        const { sessionId } = await api.sessions.start({
          projectId: project.id,
          userInput: prompt,
        });
        setSessionId(sessionId);
        return sessionId;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not start class';
        setStatus('failed');
        addNotification({ type: 'error', title: 'Could not start class', message });
        throw new Error(message);
      }
    },
    [reset, resetAnchors, resetLegend, setStatus, setSessionId, addNotification]
  );
}
