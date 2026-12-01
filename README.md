# LendLoop Web

Next.js web app for **LendLoop**: rent tools (**Rentals**) and share everyday items (**Neighbor Share**) with your neighbors, in English and Amharic. It talks to [lendloop-backend](../lendloop-backend).

## Requirements

- Node.js 24 (`nvm use`)
- The backend running locally (`npm run start:dev` in `lendloop-backend`, on port 3000)

## Getting started

```bash
cp .env.example .env.local      # fill in the Clerk keys (same Clerk app as the backend)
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

## Project status

1. ✅ Setup: structure, tooling, i18n, auth, API client, layout skeleton
2. ✅ Design system, animated landing page, sign-in, onboarding
3. Member experience: Rentals, Neighbor Share, chat, notifications, profile
4. Admin dashboards and finalization

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
