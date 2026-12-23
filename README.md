# TemuRamah

TemuRamah has a Next.js organizer workspace and an Expo visitor app. Both connect to one Supabase project. The visitor app uses Midtrans Sandbox for checkout. See [connected setup](docs/LIVE-SETUP.md) before running the apps.

## Run

Requires Node.js 22 or newer. After configuring the two app environment files and applying the migrations:

```sh
npm ci
npm run dev:web
npm run dev:mobile
```

Organizer: http://127.0.0.1:3000. Expo prints the mobile development URL. Use a development build for native Google OAuth.

## Checks

```sh
npm test
npm run build:web
npm run build:mobile:web
```

The shared package still contains pure domain tests derived from the original demo. Runtime app data comes from Supabase. The migrations have been applied to the linked project; the payment webhook still awaits Midtrans Sandbox configuration and an end-to-end test.

## Project layout

- `apps/organizer-web`: event management, accessibility requests, and server validated check-in.
- `apps/mobile`: discovery, account sessions, checkout, and tickets.
- `packages/shared`: domain rules and database row conversion.
- `supabase/migrations`: schema, RLS policies, and transactional database functions.
- `supabase/functions`: Midtrans Sandbox checkout and notification handling.
