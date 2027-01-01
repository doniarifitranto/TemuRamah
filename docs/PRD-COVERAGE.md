# PRD coverage

The organizer and visitor apps now read and write through the same Supabase project. Organizer email/password sign-in, visitor Google and email sign-in, database-backed event management, accessibility requests, check-in, ticket records, and Midtrans Sandbox checkout are implemented. Tickets are issued only by the verified payment webhook. See [connected setup](LIVE-SETUP.md).

The following still need implementation or validation before production use: project deployment and end-to-end payment tests, refunds and payment reconciliation, end-to-end automatic schedule/payment push delivery testing, push receipt processing, staff roles, native offline ticket caching, device accessibility checks, and formal privacy/retention review for accessibility requests. Android FCM credentials and a manual push delivery test are complete. See [push setup](PUSH-NOTIFICATIONS.md).
