import { useState } from 'react';
import { CardPreview } from './components/CardPreview';
import { PaymentForm } from './components/PaymentForm';
import { ProcessingScreen } from './components/ProcessingScreen';
import { StatusScreen } from './components/StatusScreen';
import { TransactionDetails } from './components/TransactionDetails';
import { TransactionHistory } from './components/TransactionHistory';
import { useBeforeUnloadWarning } from './hooks/useBeforeUnloadWarning';
import { usePaymentForm } from './hooks/usePaymentForm';
import { useStartup } from './hooks/useStartup';
import { useActiveTransaction, usePaymentStore } from './store/paymentStore';

export default function App() {
  const status = usePaymentStore((state) => state.status);
  const pay = usePaymentStore((state) => state.pay);
  const retry = usePaymentStore((state) => state.retry);
  const reset = usePaymentStore((state) => state.reset);
  const transaction = useActiveTransaction();
  // The form state lives here so "Edit details" can return to what was typed.
  const form = usePaymentForm();
  const [isReturning, setIsReturning] = useState(false);

  useStartup();
  useBeforeUnloadWarning(status === 'processing');

  const backToForm = () => {
    setIsReturning(true);
    reset();
  };

  const startNewPayment = () => {
    form.reset();
    backToForm();
  };

  const renderStep = () => {
    if (status === 'idle' || !transaction) {
      return <PaymentForm form={form} focusOnMount={isReturning} onSubmit={pay} />;
    }
    if (status === 'processing') return <ProcessingScreen transaction={transaction} />;
    return (
      <StatusScreen
        status={status}
        transaction={transaction}
        onRetry={retry}
        onNewPayment={startNewPayment}
        onEditDetails={backToForm}
      />
    );
  };

  return (
    <main className="layout">
      <header>
        <h1>Secure checkout</h1>
        <p className="hint">Demo gateway. No real money moves.</p>
      </header>
      <div className="checkout">
        <CardPreview
          cardNumber={form.values.cardNumber}
          cardholderName={form.values.cardholderName}
          expiry={form.values.expiry}
          cardType={form.cardType}
        />
        {renderStep()}
      </div>
      <TransactionHistory />
      <TransactionDetails />
    </main>
  );
}
