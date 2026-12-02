# LendLoop Web — Architecture

## Stack

| Concern    | Choice                                                                           |
| ---------- | -------------------------------------------------------------------------------- |
| Framework  | Next.js (App Router, React Server Components), TypeScript strict                 |
| Styling    | Tailwind CSS v4, design tokens in `src/app/globals.css`                          |
| Components | shadcn/ui-style components on Radix primitives (`src/components/ui`)             |
| Animation  | Motion (`motion/react`)                                                          |
| i18n       | next-intl: `en` (no URL prefix) and `am` (`/am/...`), toggle in the header       |
| Auth       | The API's own sign-in (email/phone + codes, Google); see “Authentication” below  |
| Data       | TanStack Query + a typed `openapi-fetch` client generated from the API's OpenAPI |
| Theme      | next-themes (light, dark, system)                                                |

## Structure

```
src/
├─ app/
│  ├─ globals.css               design tokens (colors, radius, fonts)
│  └─ [locale]/                 every page lives under the language segment
│     ├─ layout.tsx             <html lang>, fonts, next-intl, providers (auth, query)
│     ├─ (marketing)/           public landing page
│     ├─ (auth)/                sign-in, sign-up, verify, forgot-password (photo panel layout)
│     └─ (app)/                 signed-in area: header + Rentals / Neighbor Share tabs
│        ├─ onboarding/         join a community → waiting for approval (non-members land here)
│        └─ (member)/           gate: active members only (else → onboarding)
│        │  ├─ rentals/ share/ loans/ messages/ notifications/ profile/
│        ├─ admin/              community console (moderators/admins; super admins pick any community)
│        └─ platform/           platform console (super admins)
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
│  ├─ api/                      client, generated schema.d.ts, error handling, useApi
│  ├─ auth/                     AuthProvider (in-memory token, refresh), auth API calls, hasSession()
│  ├─ query/                    TanStack Query client
│  ├─ env.ts                    validated public env
│  └─ utils.ts                  cn()
└─ proxy.ts                     signed-in redirects (via the ll_session cookie) + locale handling
e2e/                            Playwright suite (see README)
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
- **Sign-in screens** use the neighbors photo (`public/images/auth-neighbors.jpg`): the left half on desktop with a slow zoom and the proverb, a banner fading into the form on phones. Fully translated (EN/AM).

## Member experience (Phase 3)

| Area           | Routes                                                          | Notes                                                                                                                                                                                                                                                                                                         |
| -------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rentals        | `/rentals`, `/rentals/new`, `/rentals/:id`, `/rentals/:id/edit` | Search (debounced), Free/Paid/Mine filters, category chips, infinite grid. The listing page has a gallery, unavailable dates and a request box with a live total (the same rule as the API). Owners get edit, delete and photos. Photos use a signed PUT: get the URL, PUT straight to storage, then confirm. |
| Loans          | `/loans`, `/loans/:id`                                          | Borrowing and lending, active and past. Buttons come from the API's `allowedActions`. Owners record payments or waive the fee. Reviews open after the return. The history timeline shows each status change. "Message" opens the loan's chat.                                                                 |
| Neighbor Share | `/share`, `/share/:id`                                          | Need/Offer board, new post (bottom sheet on phones), respond (which opens a chat), accept, decline, withdraw, and lent/returned taps.                                                                                                                                                                         |
| Chat           | `/messages`, `/messages/:id`                                    | Split view on desktop, one pane at a time on phones. Day separators, "seen", older pages, Enter to send.                                                                                                                                                                                                      |
| Notifications  | `/notifications`                                                | Rendered in the request language. Mark read / mark all. Browser push opt-in (`public/sw.js`), shown only when the API has VAPID keys.                                                                                                                                                                         |
| Profile        | `/profile`                                                      | Display name, bio, saved language (also switches the UI), email on/off, rating, sign out.                                                                                                                                                                                                                     |

- **Navigation:** the header shows the two tabs plus My loans, Messages and Notifications with unread badges. Phones get a bottom tab bar (Rentals, Share, Messages, My loans, Profile) that respects the safe area.
- **Live updates:** `lib/realtime` reads the API's Server-Sent Events stream with `fetch`, so the access token goes in a header, and reconnects with backoff. `RealtimeProvider` turns events into TanStack Query invalidations and toasts.
- **Response types:** they live in `features/*/types.ts` and mirror the API's views. The OpenAPI document describes requests, not responses yet, so these are written by hand.
- **Preview harness:** `/dev/preview/<screen>` renders the real screens with sample data (`src/dev/`). It's for checking layouts without signing in, and returns 404 in production.

## Authentication

- `lib/auth/auth-provider.tsx` holds the **access token in memory only** (never in storage). It refreshes 60 s before expiry through `POST /auth/refresh`, which uses the httpOnly refresh cookie; concurrent refreshes share one request, and other tabs follow sign-in/out through a `BroadcastChannel`.
- `useApi()` and the realtime stream ask the provider for a token, so every request carries a fresh one.
- The server can't see the token, so first paint and `proxy.ts` use the harmless `ll_session` cookie to decide between "signed in" UI and redirecting to `/sign-in?next=…`. Gates (`MemberGate`, `ConsoleGate`) confirm with `/me` on the client.
- Flows: sign-up (email or phone) → `/verify` (6-digit code, resend countdown) → onboarding; sign-in (unverified accounts are sent to `/verify`); forgot password (code + new password); Google via Google Identity Services when `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is set. `?next=` only accepts same-site paths.
- Profile → "Sign-in & security": change or set a password, list signed-in devices, sign out the others.

## Admin consoles (Phase 4)

| Console   | Who                                                      | Routes                                                                                                                            |
| --------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Community | Moderators and admins of a community; super admins (any) | `/admin` overview, `/admin/members`, `/admin/reports`, `/admin/disputes`, `/admin/invites`, `/admin/settings`, `/admin/activity`  |
| Platform  | Super admins                                             | `/platform` overview, `/platform/users`, `/platform/communities`, `/platform/catalog`, `/platform/settings`, `/platform/activity` |

- Menu items appear per permission (from `/me`): moderators see members, reports and disputes; admins also get the overview, invites, settings and activity. The API enforces every permission again.
- Shared pieces live in `features/admin`: `ConsoleShell` (side menu on desktop, pill row on phones), `ConsoleGate`, the community picker (`admin-community.tsx`, remembered per browser), and widgets (stat cards, the 30-day chart, status pills, reason dialogs).
- Destructive or sensitive actions (reject, suspend, ban, resolve) always go through a dialog; platform user changes require a written reason, which ends up in the audit log.
