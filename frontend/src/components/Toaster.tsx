import { useUiStore } from '../store/uiStore';
import { CheckIcon, InfoIcon, XIcon } from './icons';

const ICONS = { success: CheckIcon, error: XIcon, info: InfoIcon };

/** Short confirmations; announced politely and never steal focus. */
export function Toaster() {
  const toasts = useUiStore((state) => state.toasts);
  const dismiss = useUiStore((state) => state.dismissToast);

  return (
    <div className="toaster" role="status" aria-live="polite">
      {toasts.map(({ id, tone, message }) => {
        const Icon = ICONS[tone];
        return (
          <div key={id} className={`toast toast--${tone}`}>
            <span className="toast__icon">
              <Icon size={16} strokeWidth={2.5} />
            </span>
            <span className="toast__message">{message}</span>
            <button
              type="button"
              className="icon-button"
              aria-label="Dismiss notification"
              onClick={() => dismiss(id)}
            >
              <XIcon size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
