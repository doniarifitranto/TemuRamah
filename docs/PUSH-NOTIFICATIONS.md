# Mobile notifications: local reminders, schedule changes, and payments

The supplied `panduan-notifikasi-mobile.md` correctly describes the basic Expo pieces, but its example only sends **local** notifications. TemuRamah already had local event and session reminders. This integration adds remote push delivery for **new organizer schedule changes**, **checkout sessions ready to pay**, and **confirmed payments** so an opted-in visitor can receive them while the app is closed.

| Guide step | TemuRamah implementation |
| --- | --- |
| Foreground handler | `apps/mobile/src/reminders.native.js` shows notifications and gives foreground haptic feedback. |
| Android channel and permission | The existing `event-reminders-v1` channel uses a vibration pattern. Permission is requested when a signed-in user enables **Notifikasi dan getar**. |
| Local notifications | Ticketed event reminders fire one hour before an event; session reminders fire ten minutes before a session. No server is needed for these. |
| Expo push token | The opt-in client obtains a token for the configured EAS project and registers it through authenticated Supabase RPC. It unregisters on opt-out and before sign-out. |
| Server delivery | A database trigger queues `send-schedule-push` when an organizer inserts a schedule change. The Edge Function sends to opted-in devices whose users saved the event or hold a ticket. |
| Payment confirmation | A second trigger queues the same Edge Function only when an order changes to `Paid` after Midtrans verifies its webhook. The function sends the buyer one notification for the order, even if it contains several tickets. |
| Payment ready | Once Midtrans returns a valid checkout link, `create-checkout` queues one "Pembayaran siap" alert for the opted-in buyer. A failed checkout session never queues this alert. |

## One-time Android setup

1. Create a project in the [Firebase Console](https://console.firebase.google.com/), then add an Android app with package name `id.temuramah.visitor`. Download its `google-services.json` into `apps/mobile/`. The file is ignored by Git but explicitly included in the EAS build archive by the repository's `.easignore`; the private service account key remains excluded. The dynamic Expo configuration also accepts an EAS file environment variable named `GOOGLE_SERVICES_JSON` instead of a local file.
2. Create a Firebase service account key for FCM V1. Upload the private key to EAS with `npx eas-cli@latest credentials` → Android → Google Service Account → Push Notifications (FCM V1). Do not put that private key in Git.
3. Rebuild the Android development app with `npx eas-cli@latest build --platform android --profile development` and install the new APK. JavaScript reload alone cannot add the Firebase configuration to an already installed build.

See [Expo's FCM credentials guide](https://docs.expo.dev/push-notifications/fcm-credentials/) for the Firebase and EAS console screens.

## Supabase setup

The database migrations are `supabase/migrations/20270101115151_push_notifications.sql`, `supabase/migrations/20270101115251_lock_push_trigger.sql`, `supabase/migrations/20270101170000_payment_push.sql`, `supabase/migrations/20270101173000_push_dispatch_jobs.sql`, `supabase/migrations/20270101210000_push_sender_read_grants.sql`, `supabase/migrations/20270101213000_payment_ready_push.sql`, and `supabase/migrations/20270101220000_notification_inbox.sql`; the sender is `supabase/functions/send-schedule-push/index.ts`. The function has `verify_jwt = false` because each dispatch sends a random, single-use token. The Edge Function must claim that token through a service-role-only database RPC before it can send a push. A replayed or fabricated request cannot claim a job.

The mobile notification inbox opens from the bell on Jelajah acara, Tiket saya, or Profil saya, and from a tapped payment or schedule push. It saves new schedule changes, checkout-ready alerts, and confirmed payments in `app_notifications`, even if a device push is dismissed or notification permission is off. Only the signed-in owner can read or mark these records. The screen supports pull-to-refresh, an unread filter, and mark all read. Local timed event and session reminders open their event when tapped; they are not stored in this inbox. Existing alerts from before the inbox migration are not backfilled.

The linked project's API URL is stored in Supabase Vault as `temuramah_project_url`. If it is missing, schedule changes and payments still save, but the triggers cannot queue remote delivery. No webhook secret is needed in the mobile app or Edge Function.

## Test on an Android phone

1. Install the newly built development APK. Sign in and enable **Profil saya → Notifikasi dan getar**; allow Android notifications.
2. Save a published event or hold a valid ticket for it. Once the app has refreshed, check that a token row exists in `public.push_tokens` for the signed-in user. Do not copy tokens into logs or screenshots.
3. In the organizer dashboard, edit, add, or remove a session for that published event. Keep the phone app in the background to check remote delivery and vibration. Saving a draft event does not notify visitors.
4. Start a **new** Midtrans Sandbox checkout while signed into the opted-in buyer account. When Midtrans returns a valid checkout link, the buyer should receive "Pembayaran siap". Complete the payment. A `Pending` → `Paid` order transition should then send one "Pembayaran berhasil" notification, even for a multi-ticket order. Repeated Midtrans callbacks do not create a second transition.
5. Open the app and confirm the changed schedule or paid tickets appear. If delivery fails, inspect the `send-schedule-push` Edge Function logs and the Android **Pengingat acara** notification channel settings. Android notification channels keep their original vibration settings after creation, so an old channel may need a new app installation or a manual device setting change.

Expo push tickets only confirm that Expo accepted messages, not that the phone displayed them. Production delivery should also process push receipts and alert on persistent failures. Local event and session reminders continue to work even if remote push credentials are not configured.

The current `enableRemoteNotifications: false` Expo plugin setting applies to **iOS only**. Android push can use this setup. iOS push will need an Apple Developer account, APNs credentials, and a new build with that setting enabled; iOS local reminders continue to work without it.
