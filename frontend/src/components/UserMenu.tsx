import { useEffect, useRef, useState } from 'react';
import { useAuthActions } from '../hooks/useAuthActions';
import { useAuthStore } from '../store/authStore';
import { initials } from '../utils/authValidation';
import { formatDateTime } from '../utils/formatting';
import { ConfirmDialog } from './ConfirmDialog';
import { LogOutIcon } from './icons';

/** Avatar button that opens who is signed in, with sign out. */
export function UserMenu() {
  const user = useAuthStore((state) => state.user);
  const { signOut, canSignOut } = useAuthActions();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close on Escape (returning focus to the button) or on a click outside.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  if (!user) return null;

  const askToSignOut = () => {
    setOpen(false);
    buttonRef.current?.focus(); // the dialog returns focus here on cancel
    setConfirming(true);
  };

  return (
    <div className="user-menu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="user-menu__button"
        aria-expanded={open}
        aria-controls="user-menu-panel"
        aria-label={`${initials(user.name)}, account: ${user.name}`}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="avatar" aria-hidden="true">
          {initials(user.name)}
        </span>
      </button>

      {open && (
        <div id="user-menu-panel" className="user-menu__panel">
          <div className="user-menu__who">
            <span className="avatar avatar--large" aria-hidden="true">
              {initials(user.name)}
            </span>
            <div>
              <strong>{user.name}</strong>
              <span className="muted">{user.email}</span>
            </div>
          </div>
          <p className="user-menu__meta">Signed in {formatDateTime(user.signedInAt)}</p>
          <button
            type="button"
            className="button button--ghost-danger user-menu__signout"
            onClick={askToSignOut}
            disabled={!canSignOut}
          >
            <LogOutIcon size={16} /> Sign out
          </button>
          {!canSignOut && (
            <p className="user-menu__meta">You can sign out once the payment finishes.</p>
          )}
        </div>
      )}

      {confirming && (
        <ConfirmDialog
          title="Sign out?"
          message="Your transaction history stays saved in this browser."
          confirmLabel="Sign out"
          onConfirm={signOut}
          onClose={() => setConfirming(false)}
        />
      )}
    </div>
  );
}
