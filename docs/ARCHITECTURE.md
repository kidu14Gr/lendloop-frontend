# LendLoop Web — Architecture

## Stack

| Concern    | Choice                                                                           |
| ---------- | -------------------------------------------------------------------------------- |
| Framework  | Next.js (App Router, React Server Components), TypeScript strict                 |
| Styling    | Tailwind CSS v4, design tokens in `src/app/globals.css`                          |
| Components | shadcn/ui-style components on Radix primitives (`src/components/ui`)             |
| Animation  | Motion (`motion/react`)                                                          |
| i18n       | next-intl: `en` (no URL prefix) and `am` (`/am/...`), toggle in the header       |
| Auth       | Clerk (`@clerk/nextjs`), the same Clerk app as the API                           |
| Data       | TanStack Query + a typed `openapi-fetch` client generated from the API's OpenAPI |
| Theme      | next-themes (light, dark, system)                                                |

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
│        ├─ onboarding/         join a community → waiting for approval (non-members land here)
│        └─ (member)/           gate: active members only (else → onboarding)
│           ├─ rentals/  share/  (loans/ messages/ notifications/ profile/ admin/ in Phases 3–4)
├─ components/
│  ├─ ui/                       primitives: Button, Card, Input/Textarea, Label, Field, Badge, Skeleton, Accordion, Spinner
│  ├─ motion/                   Reveal, Stagger, WordReveal, Marquee (all respect reduced motion)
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

## Design system

- **Palette:** warm coffee and terracotta (`primary`), fresh green (`accent`), cream and espresso backgrounds. Every color is a token with light and dark values.
- **Type:** Plus Jakarta Sans plus Noto Sans Ethiopic. Amharic text gets a slightly taller line height.
- **Brand motifs:** the two linked loops (the logo) and the tibeb band (`components/brand/tibeb-band.tsx`), inspired by habesha cloth borders.
- **Motion:**
  - The landing page is expressive: word-by-word headline, orbiting item chips with scroll parallax, staggered reveals, a scroll-linked timeline and marquees.
  - App pages use short transitions and micro-interactions only.
  - Every animation turns off with `prefers-reduced-motion`.
- **Responsive:** built mobile-first and checked at 320, 390 and 1440 px in both themes. Before finishing a page, take headless Chrome screenshots at phone and desktop widths, in light and dark.
- **Clerk components** are themed through CSS variables that point at our tokens, so they follow light and dark mode. Clerk has no Amharic translation, so those screens stay in English.
