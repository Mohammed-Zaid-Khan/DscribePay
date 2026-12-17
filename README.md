# DScribePay: Payment Gateway

A payment gateway UI in React with a small NestJS + Postgres mock gateway. No payment SDKs.

- Live app: _to be added after deployment_
- API: _to be added after deployment_

## Features

Everything the brief asks for, plus:

- **Checkout:** a light/dark toggle (the first visit follows the OS); a card preview that flips to show the CVV
  position (Amex keeps its 4-digit code on the front); per-field check marks and a completion
  bar; one-tap test cards and quick amounts; a live order summary; a progress stepper.
- **Processing:** staged progress and a countdown to the 6-second limit, a slow-network notice
  after 3 seconds, and a warning if the user tries to leave the page.
- **Results:** animated outcome icons, a receipt with copy-to-clipboard and print, attempt dots
  (e.g. 2 of 3), and a next step based on the failure reason.
- **Transactions:** a separate tab with totals and success rate, search, status filters, sorting,
  CSV export, clearing with confirmation, and a timeline of every attempt in the details view.
- **Insights:** above the list, an outcome bar (successful / timed out / failed with shares), a
  chart of the last 7 days stacked by outcome (hover or focus a day for its numbers, or open it
  as a table), the average gateway response time (timeouts left out) and how many retried
  payments a retry rescued. No chart library: plain HTML and CSS, worked out in
  `utils/insights.ts`. The chart colours are checked for colour-blind readers in both themes,
  and timeout sits between success and failed so red and green never touch.
- **Resilience:** an offline banner that pauses payments, toasts when a payment finishes while
  another tab is open, and history kept in step across browser tabs.
- **Demo controls:** force the next outcome (success, failure or timeout) instead of paying until
  one comes up. Works with the mock and with the API.
- **Accounts:** sign in or create an account (tabs). Every field is required. New passwords
  need 8+ characters with an uppercase letter, a lowercase letter, a number and a special
  character, shown by a live strength meter and checklist. Wrong passwords, unknown emails and
  duplicate sign-ups are refused. "Use demo account" signs in as a dummy person, for example
  `priya.nair@dscribepay.dev` / `Demo@2026`. Each user sees only their own history; the cardholder name is prefilled.
- **Look:** DScribePay brand (logo mark, `#FF9F1C` primary, `#FFBF69` secondary, `#1F1F1F` ink)
  in light and dark, and an
  animated sign-in screen (drifting gradient, a tilting card, staggered form entrance, a shake
  on a bad sign-in); every animation respects reduced motion.
- **Font:** Amazon Ember (Regular, Medium, Bold, Heavy and their italics) with Amazon Ember Mono
  for card numbers, served from `frontend/public/fonts/`. The font is Dalton Maag's and is
  licensed separately: check the licence covers web use before deploying.
- **Phones:** below 640px a bottom tab bar replaces the header tabs, details open as a bottom
  sheet, test cards and quick amounts become grids, and status filters scroll sideways. Touch
  screens get 44px tap targets, inputs stay at 16px so iPhones do not zoom, and the layout keeps
  clear of notches. It can be installed to the home screen (`manifest.webmanifest` and icons in
  `frontend/public/`); the status bar follows the light or dark theme.
- **Accessibility:** skip link, focus moved to each new screen's heading, labelled controls,
  `aria-describedby` on errors and hints, reduced-motion support.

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
| `hooks/` | Form state, focus, caret position, theme, online status, timers, toasts on finish |
| `store/` | `paymentStore`: lifecycle, retry rules, persisted history. `uiStore`: theme, view, toasts, filters, demo outcome |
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
- Optional header `X-Simulate-Outcome: success | failed | timeout` forces the outcome (same
  timings) for the demo controls. It is not part of the body, so idempotency ignores it; any
  other value is ignored and the outcome stays random.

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
- Accounts are a front-end demo, kept in this browser (`localStorage`). Passwords are stored
  only as a salted PBKDF2-SHA-256 hash, never as text, and never sent. A real gateway checkout
  is a guest page the merchant sends the customer to, so the brief has no login and the API does
  not check users. Real auth belongs on a server (hashing, sessions or tokens, rate limits), and
  the API would scope payments to the user.
- Transactions saved before sign-in existed go to the first user who signs in.
- A free Render instance sleeps when idle. The app pings it on load, but a payment made in
  the first few seconds after a long idle period may time out.
