import type { TransactionStatus } from '../types/payment';

const LABELS: Record<TransactionStatus, string> = {
  processing: 'Processing',
  success: 'Success',
  failed: 'Failed',
  timeout: 'Timeout',
};

export function StatusPill({ status }: { status: TransactionStatus }) {
  return <span className={`pill pill--${status}`}>{LABELS[status]}</span>;
}
