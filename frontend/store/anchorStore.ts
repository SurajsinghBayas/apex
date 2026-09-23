import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export type AnchorStatus = 'idle' | 'running' | 'done' | 'error';

export interface AnchorConfig {
  anchorId:     string;
  name:         string;
  persona:      string;
  model:        string;
  provider?:    string;
  systemPrompt: string;
  color?:       string; // persona color for node/card
}

export interface AnchorState extends AnchorConfig {
  status:           AnchorStatus;
  output:           string;
  error:            string | null;
  tokenCount:       number;
  latencyMs:        number;
  startedAt:        number | null; // timestamp
  receivedEventIds: Set<string>;
}

interface AnchorStoreState {
  anchors: Record<string, AnchorState>;
}

interface AnchorStoreActions {
  initAnchors:  (configs: AnchorConfig[]) => void;
  updateAnchor: (anchorId: string, patch: Partial<AnchorState>) => void;
  appendToken:  (anchorId: string, token: string, eventId: string) => void;
  resetAnchors: () => void;
}

export const useAnchorStore = create<AnchorStoreState & AnchorStoreActions>()(
  devtools(
    (set, get) => ({
      anchors: {},

      initAnchors: (configs) =>
        set({
          anchors: Object.fromEntries(
            configs.map((c) => [
              c.anchorId,
              {
                ...c,
                status:           'idle',
                output:           '',
                error:            null,
                tokenCount:       0,
                latencyMs:        0,
                startedAt:        null,
                receivedEventIds: new Set<string>(),
              },
            ])
          ),
        }),

      updateAnchor: (anchorId, patch) =>
        set((state) => ({
          anchors: {
            ...state.anchors,
            [anchorId]: { ...state.anchors[anchorId], ...patch },
          },
        })),

      // Token dedup via receivedEventIds Set — handles SSE reconnect replays (Issue #15 §2.5)
      appendToken: (anchorId, token, eventId) => {
        const anchor = get().anchors[anchorId];
        if (!anchor) return;
        if (eventId && anchor.receivedEventIds.has(eventId)) return;

        set((state) => {
          const prev = state.anchors[anchorId];
          const newIds = new Set(prev.receivedEventIds);
          if (eventId) newIds.add(eventId);

          return {
            anchors: {
              ...state.anchors,
              [anchorId]: {
                ...prev,
                output:           prev.output + token,
                tokenCount:       prev.tokenCount + 1,
                status:           'running',
                startedAt:        prev.startedAt ?? Date.now(),
                receivedEventIds: newIds,
              },
            },
          };
        });
      },

      resetAnchors: () => set({ anchors: {} }),
    }),
    { name: 'anchorStore' }
  )
);
