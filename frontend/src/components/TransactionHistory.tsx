import { useMemo, useState } from 'react';
import { useAutoFocus } from '../hooks/useAutoFocus';
import { useNow } from '../hooks/useElapsed';
import { useUserHistory } from '../hooks/useUserHistory';
import { useAuthStore } from '../store/authStore';
import { usePaymentStore } from '../store/paymentStore';
import { useUiStore } from '../store/uiStore';
import { downloadFile, toCsv } from '../utils/exportCsv';
import { countByStatus, getHistoryStats, queryHistory } from '../utils/historyQuery';
import { getInsights } from '../utils/insights';
import { ConfirmDialog } from './ConfirmDialog';
import { HistoryInsights } from './HistoryInsights';
import { HistoryStats } from './HistoryStats';
import { HistoryToolbar } from './HistoryToolbar';
import { DownloadIcon, ListIcon, PlusIcon, TrashIcon } from './icons';
import { TransactionRow } from './TransactionRow';

export function TransactionHistory() {
  const history = useUserHistory();
  const userId = useAuthStore((state) => state.user?.id);
  const select = usePaymentStore((state) => state.selectTransaction);
  const clearHistory = usePaymentStore((state) => state.clearHistory);
  const query = useUiStore((state) => state.historyQuery);
  const filter = useUiStore((state) => state.historyFilter);
  const sort = useUiStore((state) => state.historySort);
  const setView = useUiStore((state) => state.setView);
  const notify = useUiStore((state) => state.notify);
  const headingRef = useAutoFocus<HTMLHeadingElement>();
  const now = useNow();
  const [confirming, setConfirming] = useState(false);

  const visible = useMemo(
    () => queryHistory(history, { query, filter, sort }),
    [history, query, filter, sort],
  );
  const stats = useMemo(() => getHistoryStats(history), [history]);
  const counts = useMemo(() => countByStatus(history), [history]);
  // `now` moves every 30 s, so the 7-day window rolls over at midnight without a reload.
  const insights = useMemo(() => getInsights(history, new Date(now)), [history, now]);

  const exportCsv = () => {
    downloadFile(`transactions-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(visible));
    notify(`Exported ${visible.length} transaction${visible.length === 1 ? '' : 's'}`, 'success');
  };

  const clear = () => {
    clearHistory(userId);
    notify('Transaction history cleared', 'info');
  };

  return (
    <section className="history" aria-labelledby="history-title">
      <div className="history__head">
        <div>
          <h1 id="history-title" ref={headingRef} tabIndex={-1}>
            Transactions
          </h1>
          <p className="muted">Saved in this browser. Select one to see its details.</p>
        </div>
        <div className="history__actions">
          <button
            type="button"
            className="button button--small"
            onClick={exportCsv}
            disabled={visible.length === 0}
          >
            <DownloadIcon size={15} /> Export CSV
          </button>
          <button
            type="button"
            className="button button--small button--ghost-danger"
            onClick={() => setConfirming(true)}
            disabled={history.length === 0}
          >
            <TrashIcon size={15} /> Clear
          </button>
        </div>
      </div>

      <HistoryStats stats={stats} />

      {history.length > 0 && <HistoryInsights insights={insights} />}

      <div className="panel history__panel">
        {history.length === 0 ? (
          <div className="empty">
            <span className="empty__icon" aria-hidden="true">
              <ListIcon size={26} />
            </span>
            <h2>No transactions yet</h2>
            <p className="muted">Your payments will appear here, including failed attempts.</p>
            <button type="button" className="button button--primary" onClick={() => setView('checkout')}>
              <PlusIcon size={16} /> Make a payment
            </button>
          </div>
        ) : (
          <>
            <HistoryToolbar counts={counts} />
            <p className="sr-only" role="status">
              {visible.length} of {history.length} transactions shown
            </p>
            {visible.length === 0 ? (
              <div className="empty empty--compact">
                <h2>No matches</h2>
                <p className="muted">Try a different search or status filter.</p>
              </div>
            ) : (
              <ul className="rows">
                {visible.map((item) => (
                  <TransactionRow key={item.transactionId} transaction={item} now={now} onSelect={select} />
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      {confirming && (
        <ConfirmDialog
          title="Clear transaction history?"
          message="This removes your saved transactions from this browser. It cannot be undone."
          confirmLabel="Clear history"
          onConfirm={clear}
          onClose={() => setConfirming(false)}
        />
      )}
    </section>
  );
}
