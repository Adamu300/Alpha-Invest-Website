# Alpha Invest

A fintech marketing site and investment web app: visitors land on a marketing homepage, then can register, log in, and manage a demo investment wallet (deposits, withdrawals, transaction history, profile).

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the shared API server (port 5000). Not used by Alpha Invest's auth/wallet features — those talk to Firebase directly.
- `pnpm --filter @workspace/alpha-invest run dev` — run the Alpha Invest frontend (via its workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- Required env (shared, non-secret Firebase web config): `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Alpha Invest frontend: React + Vite, Tailwind, Framer Motion
- Auth + data for Alpha Invest: Firebase Authentication (email/password) + Firestore — NOT the workspace's Postgres/Drizzle/OpenAPI stack
- Shared API server: Express 5 + PostgreSQL + Drizzle ORM (unused by Alpha Invest so far)

## Where things live

- `artifacts/alpha-invest/src/lib/firebase.ts` — Firebase app/auth/Firestore init from `VITE_FIREBASE_*` env vars
- `artifacts/alpha-invest/src/contexts/AuthContext.tsx` — `useAuth()`: signUp, signIn, adminSignIn, signOutUser, updateUserProfile, current `user`/`profile`
- `artifacts/alpha-invest/src/lib/wallet.ts` — `useTransactions(uid)`, `createDeposit`, `createWithdrawal` (Firestore `transactions` collection + `users/{uid}.walletBalance`)
- `artifacts/alpha-invest/src/components/ProtectedRoute.tsx` — `ProtectedRoute` / `AdminRoute` route guards
- Firestore collections: `users/{uid}` (profile + walletBalance + role), `transactions/{id}` (uid, type, amount, method, status, createdAt)

## Architecture decisions

- Alpha Invest's auth/wallet features are Firebase-only (client SDK), by explicit user request — no backend route or Postgres table backs them. The shared `api-server`/`db` packages are unrelated to this feature set.
- Admin access is a `role: "admin"` field on the Firestore `users/{uid}` doc, checked client-side after Firebase sign-in (`adminSignIn`). There's no Firebase custom-claims/Admin SDK step, since that needs a service account — good enough for a demo, not enforced at the data layer without matching Firestore rules (see Gotchas).
- Deposits/withdrawals are demo flows: deposits post as `completed` and credit the wallet immediately; withdrawals post as `pending` and debit immediately (no real payment processor or approval workflow).

## Product

- Marketing homepage (hero, plans, testimonials, footer)
- Register / Login / Admin login
- Dashboard with live wallet balance and recent activity
- Deposit and withdrawal request flows
- Full transaction history
- Editable profile (name, phone, address)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Firebase web config values (`VITE_FIREBASE_*`) are safe to expose client-side but you still need to set Firestore Security Rules in the Firebase console yourself — this project has no Firebase CLI/Admin SDK wiring to push rules programmatically. At minimum, restrict `users/{uid}` writes to the owner (and never let a client set its own `role`), and restrict `transactions` writes to docs where `request.auth.uid == resource.data.uid` / `request.resource.data.uid`.
- To create an admin account: register normally, then manually set `role: "admin"` on that user's Firestore `users/{uid}` document from the Firebase console.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
