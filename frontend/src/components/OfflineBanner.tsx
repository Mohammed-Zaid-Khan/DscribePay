import { WifiOffIcon } from './icons';

/** Shown while the browser reports no connection; payments are paused meanwhile. */
export function OfflineBanner() {
  return (
    <div className="banner banner--warning" role="alert">
      <WifiOffIcon size={18} />
      <span>
        You are offline. Payments are paused until your connection is back; nothing has been
        charged.
      </span>
    </div>
  );
}
