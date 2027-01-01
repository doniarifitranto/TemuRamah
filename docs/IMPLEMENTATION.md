# Build scope

The user approved runnable demos plus Supabase and Midtrans integration setup.

## Applications

- Organizer: event list and counts; event editor; manual facility catalog grouped by existing venue, event, and accessibility facilities; facility assignment checkboxes in the venue map editor; schedule changes; requests inbox; manual and camera check-in; tickets.
- Visitor: event discovery and filters; details and schedule; demo checkout with per-ticket consent; individual QR tickets; communication cards, staff reply and Indonesian speech; venue map; profile and cached demo state; opt-in local event and session reminders with vibration; remote schedule-change and payment-success push integration on Android.
- Shared: constants, validation, totals, content, sample data and domain tests.
- Integration setup: environment examples, database schema and ownership policies, atomic check-in RPC, server-only payment contract and setup guide.

## Scope boundaries

Demo mode is explicitly labeled. It must never imply actual authentication, charge money, or claim production privacy guarantees. Sample names, events, venues and ticket purchases are illustrative. Live Google OAuth, camera permission on physical devices, payment callbacks, push credentials, deployment and legal approval need external setup and testing.

## Validation

Run shared domain tests, organizer production build, mobile bundle export, and rendered organizer checks. Document any unavailable native device verification. Include a PRD coverage matrix with implemented, demo-only and deferred integration states.
