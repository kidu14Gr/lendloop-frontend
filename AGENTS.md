# AGENTS.md

LendLoop web app (Next.js App Router). Read `docs/ARCHITECTURE.md` first.

- The Next.js version may be newer than you know. Check `node_modules/next/dist/docs/` (bundled docs) before using an API you're unsure about.
- Every page lives under `src/app/[locale]/`. Use `@/i18n/navigation` for Link, router and redirect.
- All user-visible text goes in `src/messages/en.json` **and** `am.json`.
- Data: TanStack Query hooks in `src/features/<feature>/hooks`, calling the typed client (`useApi()` / `getServerApi()`) and `unwrap()`.
- After backend API changes, run `npm run api:types` with the backend running.
- Use semantic color tokens only, and respect reduced motion.
- Run `npm run verify` before calling a phase done.
