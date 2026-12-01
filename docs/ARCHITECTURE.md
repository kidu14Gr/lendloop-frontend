# LendLoop Web — Architecture

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js (App Router, React Server Components), TypeScript strict |
| Styling | Tailwind CSS v4, design tokens in `src/app/globals.css` |
| Components | shadcn/ui-style components on Radix primitives (`src/components/ui`) |
| Animation | Motion (`motion/react`) |
| i18n | next-intl: `en` (no URL prefix) and `am` (`/am/...`), toggle in the header |
| Auth | Clerk (`@clerk/nextjs`), the same Clerk app as the API |
| Data | TanStack Query + a typed `openapi-fetch` client generated from the API's OpenAPI |
| Theme | next-themes (light, dark, system) |

## Structure

```
src/
├─ app/
│  ├─ globals.css               design tokens (colors, radius, fonts)
│  └─ [locale]/                 every page lives under the language segment
│     ├─ layout.tsx             <html lang>, fonts, Clerk, next-intl, providers
│     ├─ (marketing)/           public landing page
│     ├─ (auth)/                sign-in, sign-up (Clerk components)
│     └─ (app)/                 signed-in area: header + Rentals / Neighbor Share tabs
│        ├─ rentals/  share/  onboarding/  (loans/ messages/ notifications/ profile/ admin/ later)
├─ components/
│  ├─ ui/                       generic primitives (Button, Card, Dialog…)
│  ├─ layout/                   header, tabs, language and theme toggles
│  ├─ brand/                    logo, patterns
│  ├─ common/                   small shared pieces (PageHeading…)
│  └─ providers/                client providers (Query, theme, toasts)
├─ features/                    one folder per product area (see features/README.md)
├─ i18n/                        routing, request config, locale-aware navigation
├─ messages/                    en.json, am.json
├─ lib/
│  ├─ api/                      client, generated schema.d.ts, error handling, useApi / getServerApi
│  ├─ query/                    TanStack Query client
│  ├─ env.ts                    validated public env
│  └─ utils.ts                  cn()
└─ proxy.ts                     Clerk protection + locale handling before every request
```

## Conventions

- **Links and navigation:** import `Link`, `useRouter` and `redirect` from `@/i18n/navigation`, never from `next/link` or `next/navigation`. That keeps the language in the URL.
- **Text:** every user-visible string goes in `messages/en.json` and `messages/am.json`. No hard-coded text.
- **API calls:**
  - Client components use `useApi()`, servers use `getServerApi()`. Wrap results with `unwrap()`, so failures throw `ApiError` with the backend's stable `code`.
  - Errors are shown by translating `code`. The backend's English `message` is for developers only.
- **Colors:** use only semantic tokens (`bg-primary`, `text-muted-foreground`…), so light and dark mode stay consistent.
- **Motion:** respect `prefers-reduced-motion`. The landing page can be expressive; app pages stay calm and fast.
- **Money** arrives in minor units (`amountMinor`) and is formatted with `Intl.NumberFormat` for the active locale. Times arrive in UTC and are shown in Africa/Addis_Ababa.
