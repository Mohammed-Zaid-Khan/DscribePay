import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { usePaymentStore } from './store/paymentStore';
import './styles.css';

// localStorage hydrates synchronously, so history is already loaded here.
usePaymentStore.getState().recoverInterrupted();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
