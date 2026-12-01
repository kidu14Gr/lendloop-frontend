# Features

One folder per product area. Each holds what only that area uses:

```
features/listings/
├─ components/   UI for this feature (ListingCard, ListingForm…)
├─ hooks/        data hooks wrapping TanStack Query (useListings, useCreateListing…)
├─ api.ts        typed calls to the LendLoop API for this feature
└─ schemas.ts    Zod form schemas (mirroring the API's validation)
```

Planned: `communities`, `listings`, `loans`, `share`, `chat`, `notifications`, `profile`, `admin`.
Shared UI goes in `src/components/`; framework-level helpers in `src/lib/`.
