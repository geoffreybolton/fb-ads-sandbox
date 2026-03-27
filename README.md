# fb-ads-sandbox

Next.js (App Router) + TypeScript sandbox that uses **NextAuth** (Google, Facebook for Business, and email/password) with a **Dgraph GraphQL** backend, plus two Facebook Ads UI flows.

<p align="center">
  <img src="fb-ad-creative.png" width="334" alt="Ad creative screen" />
</p>

## What's included

- **UI / framework:** Next.js App Router (`src/app/*`), Tailwind CSS, and shadcn/ui (`src/components/ui/*`)
- **Auth:** NextAuth + Dgraph adapter (`src/lib/auth/authOptions.ts`, `src/app/api/auth/[...nextauth]/route.ts`)
- **Data:** Dgraph GraphQL schema (`schema.graphql`) and Apollo client (`src/lib/apollo-client.ts`)
- **Session extension:** `POST /api/extendSession` (`src/app/api/extendSession/route.ts`) with a client refresher (`src/components/SessionRefresher.tsx`)
- **Facebook Ads UI**
  - Graph API forms and list/delete pages: `src/components/ads-create/*`
  - Mobile wizard flow (Redux): `src/components/FacebookAdMobile/*` with slices in `src/lib/features/FacebookAds/*`

## Local dev

```bash
yarn install
yarn dev
```

Then open [http://localhost:3000](http://localhost:3000)

## Environment variables (referenced in code)

Auth / NextAuth:

- `SECRET`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET`

Dgraph / GraphQL:

- `DGRAPH_GRAPHQL_ENDPOINT`
- `DGRAPH_GRAPHQL_KEY2`
- `AUTH_HEADER` (optional header name used by the adapter config)
- `NEXT_PUBLIC_DGRAPH_GRAPHQL_ENDPOINT`
- `NEXT_PUBLIC_DGRAPH_GRAPHQL_WS_ENDPOINT`

Other:

- `NEXT_PUBLIC_GOOGLE_MAP_KEY`

## Scripts

- `yarn build`: production build
- `yarn start`: run production build
- `yarn lint`: lint

## Structure (high level)

```text
src/app/
  layout.tsx
  page.tsx
  api/
    auth/[...nextauth]/route.ts
    extendSession/route.ts

src/components/
  ads-create/
  FacebookAdMobile/
  ui/

src/lib/
  apollo-client.ts
  auth/
  features/FacebookAds/

src/store/
schema.graphql
```

## Notes

This is a sandbox snapshot. Some app-specific assets and internal modules were intentionally left out of the archive.

## License

MIT. See `LICENSE`.
