import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// Status cycle: idle → planning → running → merging → done → failed → reconnecting
// awaiting_clarification: Teacher asked a question, waiting on the user
export type SessionStatus =
  | 'idle'
  | 'planning'
  | 'running'
  | 'merging'
  | 'done'
  | 'failed'
  | 'reconnecting'
  | 'awaiting_clarification';

export interface TaskPlan {
  anchorId:  string;
  persona:   string;
  model:     string;
  provider?:  string;
  task:      string;
  dependsOn?: string[];
}

export interface LegendMessage {
  id:      string;
  type:    'assumption' | 'clarify';
  message: string;
}

export interface Warning {
  id:      string;
  message: string;
}

interface SessionState {
  sessionId:      string | null;
  status:         SessionStatus;
  legendPlan:     TaskPlan[];
  legendMessages: LegendMessage[];
  mergedOutput:   string;
  warnings:       Warning[];
  prompt:         string;
  totalTokens:    number;
  totalCostUsd:   number;
  mergeStrategy:  string;
}

interface SessionActions {
  setSessionId:     (id: string) => void;
  setStatus:        (status: SessionStatus) => void;
  setLegendPlan:    (tasks: TaskPlan[]) => void;
  addLegendMessage: (msg: Omit<LegendMessage, 'id'>) => void;
  setMergedOutput:  (output: string) => void;
  addWarning:       (w: Omit<Warning, 'id'>) => void;
  setPrompt:        (prompt: string) => void;
  setTotalTokens:   (n: number) => void;
  setTotalCostUsd:  (n: number) => void;
  setMergeStrategy: (s: string) => void;
  reset:            () => void;
}


const initialState: SessionState = {
  sessionId:      null,
  status:         'idle',
  legendPlan:     [],
  legendMessages: [],
  mergedOutput:   '',
  warnings:       [],
  prompt:         '',
  totalTokens:    0,
  totalCostUsd:   0,
  mergeStrategy:  'sequential',
};

export const useSessionStore = create<SessionState & SessionActions>()(
  devtools(
    (set) => ({
      ...initialState,

      setSessionId:  (id)     => set({ sessionId: id }),
      setStatus:     (status) => set({ status }),
      setLegendPlan: (tasks)  => set({ legendPlan: tasks }),

      addLegendMessage: (msg) =>
        set((s) => ({
          legendMessages: [
            ...s.legendMessages,
            { ...msg, id: crypto.randomUUID() },
          ],
        })),

      setMergedOutput: (output) => set({ mergedOutput: output }),

      addWarning: (w) =>
        set((s) => ({
          warnings: [...s.warnings, { ...w, id: crypto.randomUUID() }],
        })),

      setPrompt: (prompt) => set({ prompt }),

      setTotalTokens:   (totalTokens)   => set({ totalTokens }),
      setTotalCostUsd:  (totalCostUsd)  => set({ totalCostUsd }),
      setMergeStrategy: (mergeStrategy) => set({ mergeStrategy }),

      reset: () => set(initialState),
    }),
    { name: 'sessionStore' }
  )
);
