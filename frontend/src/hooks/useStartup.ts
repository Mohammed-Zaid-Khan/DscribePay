import { useEffect } from 'react';
import { STORAGE_KEY } from '../config';
import { warmUpGateway } from '../services/gateway';
import { usePaymentStore } from '../store/paymentStore';

/** Wakes the backend and keeps history in step with other tabs. */
export const useStartup = (): void => {
  useEffect(() => {
    warmUpGateway();
    const sync = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) void usePaymentStore.persist.rehydrate();
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
};
