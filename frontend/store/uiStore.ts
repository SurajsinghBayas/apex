import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

export type Theme       = 'dark' | 'light';
export type ViewMode    = 'cards' | 'graph';
export type ModalType   = 'add-anchor' | 'edit-anchor' | 'confirm-delete' | 'anchor-detail' | null;

export interface Notification {
  id:      string;
  type:    'info' | 'success' | 'warning' | 'error';
  title:   string;
  message: string;
}

interface UiState {
  theme:           Theme;
  sidebarOpen:     boolean;
  viewMode:        ViewMode;
  activeModal:     ModalType;
  editingAnchorId: string | null;
  notifications:   Notification[];
}

interface UiActions {
  setTheme:           (theme: Theme) => void;
  toggleTheme:        () => void;
  toggleSidebar:      () => void;
  setSidebarOpen:     (open: boolean) => void;
  setViewMode:        (mode: ViewMode) => void;
  openModal:          (modal: ModalType, anchorId?: string) => void;
  closeModal:         () => void;
  addNotification:    (n: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

function applyThemeToDom(theme: Theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'light') {
    root.classList.remove('dark');
    root.classList.add('light');
    root.setAttribute('data-theme', 'light');
    try { localStorage.setItem('apex-theme', 'light'); } catch {}
  } else {
    root.classList.remove('light');
    root.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
    try { localStorage.setItem('apex-theme', 'dark'); } catch {}
  }
}

export const useUiStore = create<UiState & UiActions>()(
  devtools(
    persist(
      (set) => ({
        theme:           'dark',
        sidebarOpen:     true,
        viewMode:        'cards',
        activeModal:     null,
        editingAnchorId: null,
        notifications:   [],

        setTheme: (theme) => {
          applyThemeToDom(theme);
          set({ theme });
        },
        toggleTheme: () =>
          set((s) => {
            const nextTheme: Theme = s.theme === 'dark' ? 'light' : 'dark';
            applyThemeToDom(nextTheme);
            return { theme: nextTheme };
          }),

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
        partialize: (s) => ({ viewMode: s.viewMode, theme: s.theme }),
        onRehydrateStorage: () => (state) => {
          if (state?.theme) {
            applyThemeToDom(state.theme);
          }
        },
      }
    ),
    { name: 'uiStore' }
  )
);
