# Alpha Invest

A Naira-denominated fintech investment web app: visitors land on a marketing homepage, then can register, log in, deposit real funds via Paystack, invest in disclosed-rate plans, track daily profit, request withdrawals, refer other investors, and (for admins) review pending withdrawals.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, mounted at `/api`). Handles Paystack payment initialize/verify/webhook and the daily profit-accrual job. This is now load-bearing for Alpha Invest, unlike earlier in the project.
- `pnpm --filter @workspace/alpha-invest run dev` — run the Alpha Invest frontend (via its workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- Required env (shared, non-secret Firebase web config): `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`
- Required env (non-secret): `VITE_PAYSTACK_PUBLIC_KEY` (client), used only to build the checkout redirect
- Required secrets: `PAYSTACK_SECRET_KEY` (api-server — initialize/verify transactions, verify webhook signatures), `FIREBASE_SERVICE_ACCOUNT_KEY` (api-server — full JSON key, used by `firebase-admin` to verify ID tokens and read/write Firestore server-side)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Alpha Invest frontend: React + Vite, Tailwind, Framer Motion
- Auth + data for Alpha Invest: Firebase Authentication (email/password) + Firestore — NOT the workspace's Postgres/Drizzle/OpenAPI stack
- Real money movement: Paystack (NGN), verified server-side by `api-server` using `firebase-admin` — the frontend never credits a wallet on its own for a deposit
- api-server: Express 5, extended (outside the OpenAPI/Drizzle convention) with plain routes for Paystack + the accrual job; still shares the workspace's Postgres/Drizzle stack for anything unrelated to Alpha Invest

## Where things live

- `artifacts/alpha-invest/src/lib/firebase.ts` — Firebase app/auth/Firestore init from `VITE_FIREBASE_*` env vars
- `artifacts/alpha-invest/src/lib/currency.ts` — `formatNaira()`, the only place NGN formatting should be implemented
- `artifacts/alpha-invest/src/lib/plans.ts` — static `INVESTMENT_PLANS` catalog (Starter/Silver/Gold/VIP terms); plan terms are config, not Firestore data
- `artifacts/alpha-invest/src/lib/investments.ts` — `createInvestment`, `useInvestments(uid)`, `projectedAccrualDays` (Firestore `investments` collection)
- `artifacts/alpha-invest/src/lib/wallet.ts` — `useTransactions(uid)`, `createWithdrawal` (bank details + `MIN_WITHDRAWAL`), no client-side deposit function anymore
- `artifacts/alpha-invest/src/lib/apiClient.ts` — calls into api-server (`initializeDeposit`, `verifyDeposit`, `runAccrualNow`), attaching the caller's Firebase ID token
- `artifacts/alpha-invest/src/lib/referrals.ts` — referral code generation/lookup, `useReferralStats`
- `artifacts/alpha-invest/src/lib/admin.ts` — `usePendingWithdrawals`, `approveWithdrawal`, `rejectWithdrawal`
- `artifacts/alpha-invest/src/contexts/AuthContext.tsx` — `useAuth()`: signUp (now takes an optional referral code), signIn, adminSignIn, signOutUser, updateUserProfile
- `artifacts/api-server/src/routes/paystack.ts` — `/api/paystack/initialize`, `/verify`, `/webhook`
- `artifacts/api-server/src/routes/investments.ts` — `/api/investments/run-accrual` (admin-only manual trigger)
- `artifacts/api-server/src/lib/depositProcessing.ts` — the single idempotent function (`verifyAndCreditDeposit`) both `/verify` and the webhook call; also pays referral bonuses
- `artifacts/api-server/src/lib/profitAccrual.ts` — the idempotent daily accrual job (cron-scheduled + manually triggerable), pays out profit and, at maturity, returns principal
- Firestore collections: `users/{uid}` (profile, walletBalance, role, referralCode, referredBy, referralEarnings), `transactions/{id}` (uid, type, amount, method, status, reference, bankDetails, createdAt), `investments/{id}` (uid, planId, amount, dailyRatePercent, durationDays, accrualsPaid, totalEarned, status, startDate)

## Architecture decisions

- Real money only ever moves through `api-server`. The frontend can *initiate* a deposit (via Paystack) or a withdrawal *request*, but only the backend (which holds `PAYSTACK_SECRET_KEY` and verifies against Paystack's API/webhook) is allowed to mark a deposit `completed` and credit a wallet. This was a deliberate hard line — see Gotchas for why.
- Investment plan terms (rate, duration, min/max) are locked into the `Investment` document at creation time from the static plan catalog, so editing `plans.ts` later never changes existing investors' terms.
- Daily profit accrual is driven by a per-investment `accrualsPaid` counter, not a "last accrual date" — this makes the job trivially idempotent and safe to run from cron, on server boot (to catch up missed days), and from an admin's manual "run accrual" button, without ever double-paying.
- Withdrawals debit the wallet immediately on request (reserving the funds) but require admin approval before being marked paid; rejecting one refunds the wallet. No payout API is wired up — the admin sends the money outside the app (bank transfer/Paystack dashboard) and then marks the request approved. This keeps the app from ever making an unsupervised payout.
- Referral bonuses are only ever paid by the backend, only on a referred user's first Paystack-*verified* deposit — never fabricated or paid client-side.
- Admin-only Firestore reads (e.g. the pending-withdrawals queue) rely on a Firestore security rule that checks the requester's own `users/{uid}.role`, not a backend call — see Gotchas for the rule to add.

## Product

- Marketing homepage (hero, plans, testimonials, footer)
- Register (optionally with a referral code) / Login / Admin login
- Dashboard with live NGN wallet balance and recent activity
- Investment plans (Starter/Silver/Gold/VIP) with disclosed daily rate and duration; invest from wallet balance
- Deposit via Paystack (real payment, NGN)
- Withdrawal requests with a minimum amount and bank payout details, pending admin review
- Full transaction history (deposits, withdrawals, investments, profit, principal returns, referral bonuses)
- Referral page: shareable code/link, count of referred signups, referral earnings
- Editable profile (name, phone, address)
- Admin dashboard: review and approve/reject pending withdrawals

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- **Never let the frontend credit a deposit.** Earlier in this project deposits were an instant, purely client-side `createDeposit()` Firestore write. That function no longer exists — deposits must go through `api-server`'s Paystack initialize/verify/webhook flow, which is the only place with the secret key needed to actually confirm a payment happened. If a page needs a "deposit" action, it should call `initializeDeposit` (`@/lib/apiClient`) and redirect to Paystack, never write `transactions`/`users.walletBalance` directly for a deposit.
- Firestore Security Rules still need to be set manually in the Firebase console (no CLI/rules-deploy wiring in this project). At minimum:
  - `users/{uid}`: owner can read/write their own doc but never set `role` or `walletBalance` themselves; a rule allowing `role == "admin"` (checked via `get(/databases/$(db)/documents/users/$(request.auth.uid)).data.role`) to read any user doc, for the admin dashboard.
  - `transactions/{id}`: owner can read where `resource.data.uid == request.auth.uid`; admin role can read/write any (needed for `approveWithdrawal`/`rejectWithdrawal`); regular users should not be able to write `type == "deposit"` or set `status` themselves — deposits are only ever written by the backend's Admin SDK, which bypasses security rules entirely.
  - `investments/{id}`: owner can read their own; writes should be restricted (the app writes them client-side today via `createInvestment`, which is acceptable since it's gated by the same Firestore transaction that debits the wallet, but tighten this if abuse is a concern).
- To create an admin account: register normally, then manually set `role: "admin"` on that user's Firestore `users/{uid}` document from the Firebase console.
- The api-server's daily accrual cron (`node-cron`, `0 1 * * *`) and the "run accrual now" admin endpoint call the exact same function — if you ever add a second accrual mechanism, route it through `runDailyAccrual()` too, or the `accrualsPaid` idempotency guard won't cover it.
- We deliberately did not build: a fabricated "live deposits/withdrawals" activity feed, or profit not backed by real capital. Both were requested and declined because they're the defining mechanics of an investment scam (Ponzi/HYIP) — see conversation history if this comes up again.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
