# LendLoop Web

Next.js web app for **LendLoop**: rent tools (**Rentals**) and share everyday items (**Neighbor Share**) with your neighbors, in English and Amharic. It talks to [lendloop-backend](../lendloop-backend).

## Requirements

- Node.js 24 (`nvm use`)
- The backend running locally (`npm run start:dev` in `lendloop-backend`, on port 3000)

## Getting started

```bash
cp .env.example .env.local      # API URL; optional Google client ID
npm install
npm run dev                     # http://localhost:3001
```

## Scripts

| Command                       | Purpose                                                                            |
| ----------------------------- | ---------------------------------------------------------------------------------- |
| `npm run dev`                 | Dev server on port 3001                                                            |
| `npm run build` / `npm start` | Production build / serve                                                           |
| `npm run lint`                | ESLint (Next.js rules)                                                             |
| `npm run typecheck`           | TypeScript                                                                         |
| `npm run format`              | Prettier (sorts Tailwind classes)                                                  |
| `npm run api:types`           | Regenerate API types from the backend's OpenAPI document (backend must be running) |
| `npm run verify`              | Everything CI runs                                                                 |
| `npm run e2e`                 | Playwright end-to-end suite (see below)                                            |

**Previewing screens without signing in (development only):** open `/dev/preview/<screen>` (`rentals`, `listing`, `listing-new`, `loans`, `loan`, `share`, `share-post`, `inbox`, `conversation`, `notifications`, `profile`; add `/am` in front for Amharic). These are the real components rendered with sample data, handy for checking layouts at phone width and in dark mode. The route returns 404 in production.

## End-to-end tests

`npm run e2e` runs the Playwright suite in your installed Google Chrome. It starts its own API (port 3100, database `lendloop_e2e_test`, wiped and re-seeded every run) and a production build of this app (port 3101, built into `.next-e2e/`), so your development servers and data are untouched. Postgres and Redis must be running (`docker compose up -d` in `lendloop-backend`).

- Seeded accounts (password `E2e-Neighbors-2026!`): `super@`, `admin@`, `lender@`, `borrower@`, `applicant@e2e.lendloop.test`. You can sign in with them on port 3101 while the suite's servers are up.
- Tests tagged `@mobile` also run on a Pixel 7 viewport. `npm run e2e:report` opens the last HTML report (traces and screenshots of failures).

## Project status

1. ✅ Setup: structure, tooling, i18n, auth, API client, layout skeleton
2. ✅ Design system, animated landing page, sign-in, onboarding
3. ✅ Member experience: Rentals, Neighbor Share, chat, notifications, profile
4. ✅ Admin dashboards (community + platform) and finalization (own sign-in, Playwright suite)

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
