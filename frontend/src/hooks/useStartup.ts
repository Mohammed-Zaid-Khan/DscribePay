import { useEffect } from 'react';
import { AUTH_STORAGE_KEY, STORAGE_KEY } from '../config';
import { warmUpGateway } from '../services/gateway';
import { useAuthStore } from '../store/authStore';
import { usePaymentStore } from '../store/paymentStore';

/** Wakes the backend and keeps history and sign-in in step with other tabs. */
export const useStartup = (): void => {
  useEffect(() => {
    warmUpGateway();
    const sync = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) void usePaymentStore.persist.rehydrate();
      if (event.key === AUTH_STORAGE_KEY) void useAuthStore.persist.rehydrate();
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
};
