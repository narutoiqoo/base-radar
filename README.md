# BaseLens (base-radar)

Base Mainnet (Chain ID 8453) token scanner & on-chain risk analytics — Milestone 1 foundation.

Milestone 1 includes the Next.js App Router + TypeScript + Tailwind CSS v4 + shadcn/ui shell,
strict scanner data types, viem-backed Base address validation, homepage, Discover page, and the
token report shell. No live RPC scanning yet (Milestone 2), and no fabricated token/market data:
unavailable fields are explicitly labelled.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Copy `.env.example` to `.env.local` before Milestone 2
(the public Base RPC works with zero API keys).

## Test Milestone 1

- Submit an empty input, `0x123`, or invalid hex in the search bar: inline errors block navigation.
- Paste Base USDC `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` and click Scan Token:
  routes to `/token/0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`.
- Visit `/token/not-an-address`: server-side invalid-address screen.
