import { useState } from 'react';
import { useAutoFocus } from '../hooks/useAutoFocus';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { PaymentFormController } from '../hooks/usePaymentForm';
import { useAuthStore } from '../store/authStore';
import { useActiveTransaction, usePaymentStore } from '../store/paymentStore';
import { useUiStore } from '../store/uiStore';
import { maskFromLast4, toMinorUnits } from '../utils/formatting';
import { CardPreview } from './CardPreview';
import { DemoControls } from './DemoControls';
import { OfflineBanner } from './OfflineBanner';
import { OrderSummary } from './OrderSummary';
import { PaymentForm } from './PaymentForm';
import { ProcessingScreen } from './ProcessingScreen';
import { StatusScreen } from './StatusScreen';
import { Stepper } from './Stepper';

interface CheckoutViewProps {
  form: PaymentFormController;
  /** True when the user arrives from another tab, so focus moves to the heading. */
  focusHeading: boolean;
}

export function CheckoutView({ form, focusHeading }: CheckoutViewProps) {
  const status = usePaymentStore((state) => state.status);
  const pay = usePaymentStore((state) => state.pay);
  const userId = useAuthStore((state) => state.user?.id);
  const retry = usePaymentStore((state) => state.retry);
  const reset = usePaymentStore((state) => state.reset);
  const setView = useUiStore((state) => state.setView);
  const transaction = useActiveTransaction();
  const isOnline = useOnlineStatus();
  // The processing and result screens focus their own headings instead.
  const headingRef = useAutoFocus<HTMLHeadingElement>(focusHeading && status === 'idle');
  const [isReturning, setIsReturning] = useState(false);

  const backToForm = () => {
    setIsReturning(true);
    reset();
  };

  const startNewPayment = () => {
    form.reset();
    backToForm();
  };

  // While a payment runs or shows its result, the summary shows what was actually sent.
  const amountMinor = transaction ? transaction.amountMinor : toMinorUnits(form.values.amount || '0');
  const currency = transaction ? transaction.currency : form.values.currency;
  // Likewise the card preview shows the card that was charged, not what the form holds now.
  const sentCard = transaction && {
    maskedNumber: maskFromLast4(transaction.cardLast4, transaction.cardType),
    cardholderName: transaction.cardholderName,
    cardType: transaction.cardType,
  };

  const renderStep = () => {
    if (status === 'idle' || !transaction) {
      return (
        <PaymentForm
          form={form}
          focusOnMount={isReturning}
          isOnline={isOnline}
          onSubmit={(details) => void pay(details, userId)}
        />
      );
    }
    if (status === 'processing') return <ProcessingScreen transaction={transaction} />;
    return (
      <StatusScreen
        status={status}
        transaction={transaction}
        onRetry={retry}
        onNewPayment={startNewPayment}
        onEditDetails={backToForm}
        onViewHistory={() => setView('history')}
      />
    );
  };

  return (
    <div className="checkout">
      <aside className="checkout__aside">
        <h1 ref={headingRef} tabIndex={-1} className="checkout__title">
          Complete your payment
        </h1>
        <CardPreview
          cardNumber={form.values.cardNumber}
          maskedNumber={sentCard?.maskedNumber}
          cardholderName={sentCard?.cardholderName ?? form.values.cardholderName}
          expiry={form.values.expiry}
          cvv={form.values.cvv}
          cvvLength={form.cvvLength}
          cardType={sentCard?.cardType ?? form.cardType}
          showBack={!sentCard && form.focused === 'cvv'}
        />
        <OrderSummary amountMinor={amountMinor} currency={currency} />
      </aside>

      <div className="checkout__main">
        {!isOnline && <OfflineBanner />}
        <Stepper status={status} />
        {renderStep()}
        <DemoControls />
      </div>
    </div>
  );
}
