import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

export type ViewMode    = 'cards' | 'graph';
export type ModalType   = 'add-anchor' | 'edit-anchor' | 'confirm-delete' | 'anchor-detail' | null;

export interface Notification {
  id:      string;
  type:    'info' | 'success' | 'warning' | 'error';
  title:   string;
  message: string;
}

interface UiState {
  sidebarOpen:   boolean;
  viewMode:      ViewMode;
  activeModal:   ModalType;
  editingAnchorId: string | null;
  notifications: Notification[];
}

interface UiActions {
  toggleSidebar:      () => void;
  setSidebarOpen:     (open: boolean) => void;
  setViewMode:        (mode: ViewMode) => void;
  openModal:          (modal: ModalType, anchorId?: string) => void;
  closeModal:         () => void;
  addNotification:    (n: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

export const useUiStore = create<UiState & UiActions>()(
  devtools(
    persist(
      (set) => ({
        sidebarOpen:     true,
        viewMode:        'cards',
        activeModal:     null,
        editingAnchorId: null,
        notifications:   [],

        toggleSidebar:  () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
        setSidebarOpen: (open) => set({ sidebarOpen: open }),
        setViewMode:    (mode) => set({ viewMode: mode }),

        openModal: (modal, anchorId) =>
          set({ activeModal: modal, editingAnchorId: anchorId ?? null }),
        closeModal: () =>
          set({ activeModal: null, editingAnchorId: null }),

        addNotification: (n) =>
          set((s) => ({
            notifications: [
              ...s.notifications,
              { ...n, id: crypto.randomUUID() },
            ],
          })),

        removeNotification: (id) =>
          set((s) => ({
            notifications: s.notifications.filter((n) => n.id !== id),
          })),

        clearNotifications: () => set({ notifications: [] }),
      }),
      {
        name:       'apex-ui',
        // Only persist viewMode — modals and notifications reset on page load (Issue #15 §3.5)
        partialize: (s) => ({ viewMode: s.viewMode }),
      }
    ),
    { name: 'uiStore' }
  )
);
