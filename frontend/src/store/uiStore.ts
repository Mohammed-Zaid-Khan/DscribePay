import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TOAST_DURATION_MS, UI_STORAGE_KEY } from '../config';
import { setDemoOutcome } from '../services/demoMode';
import type { HistoryFilter, HistorySort } from '../types/payment';
import type { AppView, DemoOutcome, Theme, Toast, ToastTone } from '../types/ui';

const systemTheme = (): Theme =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

interface UiState {
  theme: Theme;
  view: AppView;
  /** True once the user has switched views, so focus can follow them. */
  hasNavigated: boolean;
  toasts: Toast[];
  demoOutcome: DemoOutcome;
  historyQuery: string;
  historyFilter: HistoryFilter;
  historySort: HistorySort;

  toggleTheme: () => void;
  setView: (view: AppView) => void;
  /** Back to checkout with cleared filters, after signing in or out. */
  startSession: (focusMain: boolean) => void;
  notify: (message: string, tone?: ToastTone) => void;
  dismissToast: (id: string) => void;
  setDemoOutcome: (outcome: DemoOutcome) => void;
  setHistoryQuery: (query: string) => void;
  setHistoryFilter: (filter: HistoryFilter) => void;
  setHistorySort: (sort: HistorySort) => void;
}

/** Shared UI state: theme, current view, toasts, demo controls and history filters. */
export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      // First visit follows the OS; after that the user's choice is kept.
      theme: systemTheme(),
      view: 'checkout',
      hasNavigated: false,
      toasts: [],
      demoOutcome: 'random',
      historyQuery: '',
      historyFilter: 'all',
      historySort: 'newest',

      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      setView: (view) => {
        if (view !== get().view) set({ view, hasNavigated: true });
      },
      startSession: (focusMain) =>
        set({ view: 'checkout', hasNavigated: focusMain, historyQuery: '', historyFilter: 'all' }),

      notify: (message, tone = 'info') => {
        const id = crypto.randomUUID();
        // Keep at most three on screen.
        set((state) => ({ toasts: [...state.toasts.slice(-2), { id, tone, message }] }));
        setTimeout(() => get().dismissToast(id), TOAST_DURATION_MS);
      },
      dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

      setDemoOutcome: (demoOutcome) => {
        setDemoOutcome(demoOutcome);
        set({ demoOutcome });
      },

      setHistoryQuery: (historyQuery) => set({ historyQuery }),
      setHistoryFilter: (historyFilter) => set({ historyFilter }),
      setHistorySort: (historySort) => set({ historySort }),
    }),
    {
      name: UI_STORAGE_KEY,
      version: 2,
      // Version 1 also allowed "system": resolve it to what the OS uses now.
      migrate: (persisted) => {
        const theme = (persisted as { theme?: unknown } | undefined)?.theme;
        return { theme: theme === 'light' || theme === 'dark' ? theme : systemTheme() } as UiState;
      },
      // Only the theme is worth remembering between visits.
      partialize: (state) => ({ theme: state.theme }),
    },
  ),
);
