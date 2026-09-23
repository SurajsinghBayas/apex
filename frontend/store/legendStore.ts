import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// Dedicated legendStore — tracks Legend's reasoning and task decomposition
// Separate from sessionStore per Issue requirement: "legendStore"

export interface SubtaskAssignment {
  anchorId: string;
  persona:  string;
  model:    string;
  provider?: string;
  task:     string;         // the specific subtask Legend assigned
  rationale?: string;       // why Legend chose this anchor
  color?:  string;
}

export interface LegendThought {
  id:        string;
  type:      'assumption' | 'clarify' | 'reasoning' | 'warning';
  message:   string;
  timestamp: number;
}

interface LegendState {
  originalPrompt:  string;
  decomposedTasks: SubtaskAssignment[];
  thoughts:        LegendThought[];
  planVisible:     boolean;
}

interface LegendActions {
  setPlan:         (prompt: string, tasks: SubtaskAssignment[]) => void;
  addThought:      (thought: Omit<LegendThought, 'id' | 'timestamp'>) => void;
  togglePlan:      () => void;
  setPlanVisible:  (v: boolean) => void;
  resetLegend:     () => void;
}

const initialState: LegendState = {
  originalPrompt:  '',
  decomposedTasks: [],
  thoughts:        [],
  planVisible:     true,
};

export const useLegendStore = create<LegendState & LegendActions>()(
  devtools(
    (set) => ({
      ...initialState,

      setPlan: (prompt, tasks) =>
        set({ originalPrompt: prompt, decomposedTasks: tasks }),

      addThought: (thought) =>
        set((s) => ({
          thoughts: [
            ...s.thoughts,
            { ...thought, id: crypto.randomUUID(), timestamp: Date.now() },
          ],
        })),

      togglePlan:     () => set((s) => ({ planVisible: !s.planVisible })),
      setPlanVisible: (v) => set({ planVisible: v }),
      resetLegend:    () => set(initialState),
    }),
    { name: 'legendStore' }
  )
);
