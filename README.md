# Payment Gateway

A payment gateway UI in React with a small NestJS + Postgres mock gateway. No payment SDKs.

- Live app: _to be added after deployment_
- API: _to be added after deployment_

## Stack

React 19, TypeScript, Vite, Zustand · NestJS 11, `pg`, Postgres (Neon)

## Run locally

Needs Node 22 or newer.

```bash
# API (http://localhost:3000)
cd backend
npm install
cp .env.example .env      # set DATABASE_URL, or leave empty to store in memory
npm run start:dev

# Web app (http://localhost:5173), in a second terminal
cd frontend
npm install
cp .env.example .env      # leave VITE_API_URL empty to use the in-browser mock
npm run dev
```

`npm test` works in both folders.

Test cards (any future expiry): Visa `4242 4242 4242 4242`, Mastercard `5555 5555 5555 4444`,
Amex `3782 822463 10005` (4-digit CVV).

## How it works

```
PaymentForm → usePaymentStore.pay() → processPayment() → gateway → POST /api/pay
                                       6s AbortController
idle → processing → success | failed | timeout
```

| Folder (frontend/src) | Responsibility |
| --- | --- |
| `components/` | Rendering only |
| `hooks/` | Form state, focus, caret position, unload warning |
| `store/` | Lifecycle, retry rules, persisted history |
| `services/` | API gateway, mock gateway, timeout handling |
| `utils/` | Validation, formatting, card detection, messages |
| `types/` | Shared TypeScript types |

**Why Zustand:** the global state is small (status, active transaction, history), and Zustand
covers it with `persist` built in and no providers or reducer boilerplate.

**Idempotency:** the browser creates one `crypto.randomUUID()` per payment and reuses it for
every retry. The API claims an attempt with a single SQL statement, so two simultaneous
requests cannot both run, a successful payment is never run again, the 3 attempt limit is
enforced on the server too, and an ID cannot be reused for a different amount or card.

## API

`POST /api/pay` with `{ transactionId, amountMinor, currency, cardholderName, cardType, cardLast4 }`

- `200` `{ status: "success" }`, `{ status: "failed", reason }` or `{ status: "timeout" }`
- 60% success and 25% failure after 2s; 15% timeout after 8s
- `409` already processing, `422` ID reused for a different payment

`GET /api/health`

## Deployment

1. **API on Render:** New → Blueprint → this repository (`render.yaml`). Set `DATABASE_URL`
   and `FRONTEND_ORIGIN` (the web app's URL).
2. **Web app on Vercel:** import the repository, set the root directory to `frontend`, and add
   `VITE_API_URL` with the Render URL.

## Assumptions

- The full card number and CVV never leave the form. They are not sent, logged or stored;
  only the card type and last 4 digits are. A real gateway would tokenise the card.
- Card numbers must also pass the Luhn check.
- Every card type is grouped in 4s, as the brief asks (real Amex cards use 4-6-5).
- Amounts are sent as integer paise/cents, between 1 and 1,000,000.
- A network error counts as one of the 3 attempts.
- "Edit details" starts a new payment with a new ID, because the payment itself changed.
- A payment interrupted by a refresh is shown as timed out. It cannot be retried, because
  the details needed for it are deliberately not stored.
- History is per browser (`localStorage`); the database is the API's idempotency record.
- A free Render instance sleeps when idle. The app pings it on load, but a payment made in
  the first few seconds after a long idle period may time out.
