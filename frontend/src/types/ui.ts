export type Theme = 'light' | 'dark';

export type AppView = 'checkout' | 'history';

/** Lets a demo force the mock gateway's outcome instead of rolling for it. */
export type DemoOutcome = 'random' | 'success' | 'failed' | 'timeout';

export type ToastTone = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  tone: ToastTone;
  message: string;
}
