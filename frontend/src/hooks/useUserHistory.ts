import { useMemo } from 'react';
import { useAuthStore } from '../store/authStore';
import { usePaymentStore } from '../store/paymentStore';
import type { Transaction } from '../types/payment';

/** Only the signed-in user's transactions. */
export const useUserHistory = (): Transaction[] => {
  const history = usePaymentStore((state) => state.history);
  const userId = useAuthStore((state) => state.user?.id);
  return useMemo(() => history.filter((item) => item.ownerId === userId), [history, userId]);
};
