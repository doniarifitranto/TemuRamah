# TemuRamah: User Mobile App (PRD)

Event ticketing with accessibility support (prototype)

| Item              | Detail                                                                          |
|---|---|
| Version           | 0.4 (supersedes v0.1 to v0.3)                                                       |
| Date              | 21 December 2026                                                                    |
| Scope of this PRD | User (visitor) mobile app only. The organizer web app is covered in a separate PRD. |
| Stage             | Prototype. Payments use Midtrans Sandbox; no real money is processed.               |

## Contents

- [1. Overview](#1-overview)
- [2. Prototype goals and hypotheses](#2-prototype-goals-and-hypotheses)
- [3. Users and roles](#3-users-and-roles)
- [4. Assumptions and constraints](#4-assumptions-and-constraints)
- [5. MVP scope](#5-mvp-scope)
- [6. Dependencies on the organizer web app](#6-dependencies-on-the-organizer-web-app)
- [7. Functional requirements](#7-functional-requirements)
- [8. Non-functional requirements](#8-non-functional-requirements)
- [9. Technical approach](#9-technical-approach)
- [10. Open items](#10-open-items)
- [11. Changes since v0.1](#11-changes-since-v01)

## 1. Overview

TemuRamah is a mobile app for finding and booking tickets to events, concerts and festivals. Beyond standard ticketing, it is designed for visitors with limited access, especially people who are deaf, hard of hearing or non-verbal, so they can attend and enjoy events independently. An interactive venue map shows areas, schedules and facilities so visitors can see where things are without asking for directions.

### Product purpose

- Help visitors find suitable events and understand facilities and total costs before buying.
- Let visitors attend events without verbal interaction, and communicate their needs independently, in both directions (visitor to staff and staff to visitor).
- Give clear visual information about locations and schedules, including changes.
- Let visitors voluntarily share accessibility needs with the organizer of an event, and see whether the organizer has acknowledged them.

## 2. Prototype goals and hypotheses

This is a prototype, so its job is to learn. Each hypothesis below should be tested with real users from the target groups. Thresholds are proposals to confirm before testing.

| **ID** | **Hypothesis**                                                                                                                  | **How we will measure it (proposed)**                                                                                                                        | **Related requirements**       |
|--------|---------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------|
| **H1** | Deaf and non-verbal visitors can get through entry and ask staff a question using only the Communication Cards, with no speech. | Task completed without verbal help. Time from opening the app to a full-screen card is 5 seconds or less. Participant rating of how clear the exchange felt. | CC-01 to CC-07, TK-03          |
| **H2** | Visitors can judge from the event listing and detail page whether an event meets their access needs.                            | In a scripted task, participants correctly name the event's access features. Confidence rating.                                                              | EV-01 to EV-06, MP-01 to MP-05 |
| **H3** | (Proposed addition) Deaf visitors can hold a two-way written exchange with staff using Staff Reply mode.                        | Exchange completed in both directions without gestures or speech. Staff and visitor both report understanding.                                               | CC-03                          |

**Test participants:** to be decided (proposed: 5 per group; deaf or hard of hearing, non-verbal, wheelchair users).

## 3. Users and roles

### Target users

- **Primary:** deaf, hard-of-hearing and non-verbal visitors who need to assess accessibility, arrange attendance and communicate at a venue without relying on speech.
- **Secondary:** visitors with mobility limitations and color-blind visitors.
- **General:** any visitor who wants to browse and book events.
- **Out of scope for this prototype:** blind and low-vision visitors, and sensory-sensitive visitors as a target group. Basic screen-reader labels and text scaling are still required (NF-01). The Quiet area map filter is informational only.

### Roles

| **Role**                      | **Description**                                                                                                                                                                                     |
|-------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Visitor**                   | Uses this app: browses events, books tickets, shows QR tickets, uses the map, schedules and Communication Cards.                                                                                    |
| **Organizer and venue staff** | Use the separate organizer web app: create events, set facilities and maps, publish schedule changes, respond to accessibility requests, and check visitors in by scanning QR codes. See section 6. |

## 4. Assumptions and constraints

- Prototype stage: payments run on Midtrans Sandbox using Snap in an in-app WebView, and sign-in is by Google account only.
- Android first. The app is built with React Native and Expo, using Gluestack UI, written in JavaScript. A small backend (Supabase) is needed from the start for sign-in and payments. Other data can be mocked until the user app and organizer web app connect. See section 9.
- The UI language is Indonesian. Text-to-speech is Indonesian.
- Until the backend exists, the app uses seeded mock data in the shape described in section 6.
- There is a single ticket category, "Regular", used consistently across screens, notifications and data.
- The organizer's QR scanner needs an internet connection. The user app can show a cached QR offline.

## 5. MVP scope

Priority key: Must = needed to test the hypotheses. Should = include if time allows. Could = simple or mocked version. Deferred = not in the prototype.

| **Feature**                                                                         | **Priority** | **Prototype note**                                      |
|-------------------------------------------------------------------------------------|--------------|---------------------------------------------------------|
| Event list, search, date and city filter, accessibility filters                     | Must         | Accessibility filters are new as a requirement (EV-04). |
| Event details: description, schedule, location, accessibility features, map preview | Must         | Adds interpreter, captioning and visual alert info.     |
| Visitor accounts (Google sign-in)                                                   | Must         | Communication Cards work without signing in.            |
| Checkout with cost breakdown and Midtrans Sandbox payment                           | Must         | Per-ticket accessibility form added.                    |
| My Tickets and QR tickets, one QR per ticket                                        | Must         | Changed from one QR per order.                          |
| Communication Cards with quick messages, custom message, large screen, TTS          | Must         | New: Staff Reply mode.                                  |
| Optional, private accessibility needs form with request status                      | Must         | Per ticket, saved to account, status shown to visitor.  |
| Interactive venue map with non-color cues by default                                | Must         | Static area map. No routing or live position.           |
| Schedule change and event cancellation notices                                      | Must         | Push notification plus in-app banner.                   |
| Offline access to tickets and Communication Cards                                   | Must         | Maps and schedules are cached for purchased events.     |
| Session reminders                                                                   | Should       | Local notification with vibration.                      |
| Wishlist                                                                            | Could        | Save and list only. No "on sale" notification.          |
| Refund request                                                                      | Could        | Mocked. Window counted from purchase.                   |
| In-app notification center                                                          | Deferred     | Push notification and banners are enough for now.       |
| Past event history                                                                  | Deferred     | Ended events simply show no QR action.                  |
| Saving custom messages as personal quick messages                                   | Deferred     |                                                         |
| Ticket sharing with companions, emergency broadcast, sign-language video            | Deferred     | Later phases.                                           |

## 6. Dependencies on the organizer web app

The user app only works if the organizer PRD supplies the data and actions below. Treat this table as the interface contract between the two PRDs.

| **Area**                   | **Organizer web app provides**                                                                                                             | **User app uses it for**                                                                               |
|----------------------------|--------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------|
| **Event data**             | Name, description, date, city, location, price, service fee.                                                                               | Listing, search, details, checkout.                                                                    |
| **Accessibility features** | Checklist with defined criteria: wheelchair access, sign-language interpreter, captioning, quiet area, accessible restroom, visual alerts. | Accessibility tag, filters, feature list. One shared definition keeps labels consistent across events. |
| **Venue map**              | Areas with type, opening hours and facilities.                                                                                             | Map, area panel, map filters.                                                                          |
| **Sessions and changes**   | Schedule, schedule changes, event cancellation or postponement.                                                                            | Session list, change banner, push notifications.                                                       |
| **Accessibility requests** | Receives per-ticket requests. Sets status: Received, Confirmed or Can't accommodate.                                                       | Request status on the ticket, push notification on change.                                             |
| **Check-in**               | Web scanner validates the QR code (online) and marks the ticket Used.                                                                      | "Already Used" status on the ticket.                                                                   |

## 7. Functional requirements

### 7.1 Events and accessibility information (EV)

| **ID**    | **Requirement**                                                                                                                                                   | **Priority** | **Acceptance criteria**                                                                                       |
|-----------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------|---------------------------------------------------------------------------------------------------------------|
| **EV-01** | Event list shows name, date, city, ticket price, service fee per ticket and accessibility icons.                                                                  | Must         | Every event card shows all six items. Service fee sits next to the price.                                     |
| **EV-02** | Search events by name or city.                                                                                                                                    | Must         | Results update to match the search text. Empty results show a clear message.                                  |
| **EV-03** | Filter events by date and city.                                                                                                                                   | Must         | Filters can be combined with search and cleared in one tap.                                                   |
| **EV-04** | Accessibility filters: wheelchair access, sign-language or captioning, quiet area, accessible restroom.                                                           | Must         | Multiple filters can be selected. Only events with all selected features are shown (assumption, confirm).     |
| **EV-05** | Event detail shows description, schedule, location, list of accessibility features (including interpreter, captioning and visual alerts) and a venue map preview. | Must         | Each feature is shown as text plus icon and marked available or not available.                                |
| **EV-06** | Visitors can report incorrect accessibility information.                                                                                                          | Could        | A "Report a problem" link on the event detail page sends a message to the organizer. New suggestion, confirm. |

### 7.2 Accounts (AU)

| **ID**    | **Requirement**                                                         | **Priority** | **Acceptance criteria**                                                             |
|-----------|-------------------------------------------------------------------------|--------------|-------------------------------------------------------------------------------------|
| **AU-01** | Register and sign in with a Google account.                             | Must         | First sign-in creates an account. Later sign-ins restore tickets and saved profile. |
| **AU-02** | Communication Cards and the "Need help" button work without signing in. | Must         | Cards open from a fresh install, signed out, with no internet. Proposed, confirm.   |

### 7.3 Ticket cost and checkout (CK)

| **ID**    | **Requirement**                                                   | **Priority** | **Acceptance criteria**                                                                                                                                                                                          |
|-----------|-------------------------------------------------------------------|--------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **CK-01** | Choose ticket quantity. Minimum 1.                                | Must         | Quantity cannot go below 1. Maximum per order to be decided (proposed 5).                                                                                                                                        |
| **CK-02** | Cost breakdown at checkout: subtotal, service fee, total.         | Must         | Total = (ticket price + service fee) x quantity. The buy button shows the total and updates when quantity changes.                                                                                               |
| **CK-03** | Pay with Midtrans Sandbox, using Snap in an in-app WebView.       | Must         | Success, pending and failure are shown in clear text, not color alone. Tickets are issued only after success. The app returns from the payment page automatically and shows the status confirmed by the backend. |
| **CK-04** | Purchase confirmation with order summary and link to the tickets. | Must         | Confirmation opens the new tickets in My Tickets in one tap.                                                                                                                                                     |

### 7.4 Accessibility needs form (AP)

| **ID**    | **Requirement**                                                                                                                                                                                                       | **Priority** | **Acceptance criteria**                                                                                                                            |
|-----------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| **AP-01** | Optional form at checkout, per ticket, with unchecked checkboxes: text-based communication or non-verbal, wheelchair, priority seating, assistance, sign-language interpreter, captioning, companion or carer ticket. | Must         | Purchase can be completed with no box checked. The companion option is a request flag only. There is no separate ticket category in the prototype. |
| **AP-02** | Answers are saved to the visitor's account and pre-filled at the next checkout.                                                                                                                                       | Must         | Pre-filled values can be changed for each purchase without altering the saved profile unless the visitor chooses to update it.                     |
| **AP-03** | Privacy notice and consent before the form is submitted.                                                                                                                                                              | Must         | The text states who sees the answers: only the organizer of that event. Wording to be reviewed by legal (Indonesia PDP Law).                       |
| **AP-04** | Request status is shown on the ticket: Received, Confirmed or Can't accommodate.                                                                                                                                      | Must         | Status shows as text plus icon. A push notification is sent when it changes.                                                                       |

### 7.5 Tickets and check-in (TK)

| **ID**    | **Requirement**                                                                                                                                                           | **Priority** | **Acceptance criteria**                                                                                                                     |
|-----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------|---------------------------------------------------------------------------------------------------------------------------------------------|
| **TK-01** | One ticket, with its own code (format TR-year-number) and QR, is created for each unit of quantity.                                                                       | Must         | An order of 4 produces 4 tickets. Each scans once and independently.                                                                        |
| **TK-02** | My Tickets lists orders with quantity in the title, ticket code, event name, date and location, with quick access to QR and map.                                          | Must         | Each ticket opens its own QR screen.                                                                                                        |
| **TK-03** | QR ticket screen: status badge, event summary, large high-contrast QR, ticket code in text, and the instruction "Show the QR code to the staff in the Registration area." | Must         | QR appears only for tickets with a valid status. The text code is shown as a fallback.                                                      |
| **TK-04** | A QR code is single-use. After the first scan the status becomes "Already Used".                                                                                          | Must         | The scanner on the organizer web app flags a second scan. The user app shows the updated status when online.                                |
| **TK-05** | Cached ticket QR codes display offline.                                                                                                                                   | Must         | With airplane mode on, a purchased ticket opens. The screen shows when it was last updated and notes that status updates need a connection. |
| **TK-06** | Shortcuts from the QR ticket to the Communication Cards and the map.                                                                                                      | Must         | Each shortcut opens in one tap.                                                                                                             |
| **TK-07** | Ended events show no QR action.                                                                                                                                           | Should       | Tickets for past events display without the QR button.                                                                                      |

### 7.6 Communication Cards (CC)

| **ID**    | **Requirement**                                                                                                                                     | **Priority** | **Acceptance criteria**                                                                                                                                 |
|-----------|-----------------------------------------------------------------------------------------------------------------------------------------------------|--------------|---------------------------------------------------------------------------------------------------------------------------------------------------------|
| **CC-01** | Communication card screen with an identity message on a dark background in large text.                                                              | Must         | Contrast at least 7:1. Text is readable at conversational distance. Default copy is in the content table below.                                         |
| **CC-02** | Quick messages: "Where is the accessible restroom?", "I need a seat", "I need assistance", "How much does it cost?" and "Please write your answer." | Must         | One tap opens the message full screen.                                                                                                                  |
| **CC-03** | Staff Reply mode: a "Staff reply" button on every card opens a screen where staff type a reply that is shown in very large text.                    | Must         | A hint tells the visitor to hand the phone to staff. The reply stays visible until cleared. The screen stays awake. Staff-facing text is in Indonesian. |
| **CC-04** | Custom message with a "Large Screen" button.                                                                                                        | Must         | The message fills the screen in very large lettering. The screen does not turn off while it is shown.                                                   |
| **CC-05** | Text-to-speech (TTS) button on each card, Indonesian.                                                                                               | Must         | If no Indonesian voice is installed or audio is off, the text remains visible and a short notice appears. Test on several Android devices.              |
| **CC-06** | Floating "Need help" button on the home screen.                                                                                                     | Must         | Opens the Communication Cards in one tap, signed out and offline.                                                                                       |
| **CC-07** | Shortcut to the Communication Cards from the QR ticket and map.                                                                                     | Must         | Available on both screens.                                                                                                                              |
| **CC-08** | Labels and message templates are stored as editable content, not hardcoded.                                                                         | Must         | Text can change without changing app logic. In the prototype this is a local content file.                                                              |
| **CC-09** | Save a custom message as a personal quick message.                                                                                                  | Deferred     |                                                                                                                                                         |

**Default message copy** (proposed, to be reviewed with deaf and non-verbal users; the UI uses the Indonesian version):

| **Message**               | **English**                                                  | **Indonesian**                                                                      |
|---------------------------|--------------------------------------------------------------|-------------------------------------------------------------------------------------|
| **Identity (non-verbal)** | I cannot speak. Please write or type to communicate with me. | Saya tidak dapat berbicara. Mohon tulis atau ketik untuk berkomunikasi dengan saya. |
| **Identity (deaf)**       | I am deaf. Please write or type to communicate with me.      | Saya tuli. Mohon tulis atau ketik untuk berkomunikasi dengan saya.                  |
| **Quick message**         | Please write your answer.                                    | Mohon tuliskan jawabannya.                                                          |

### 7.7 Venue map (MP)

| **ID**    | **Requirement**                                                                                                                                               | **Priority** | **Acceptance criteria**                                                            |
|-----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------|------------------------------------------------------------------------------------|
| **MP-01** | Preview the venue map on the event detail page.                                                                                                               | Must         | Tapping the preview opens the full map.                                            |
| **MP-02** | Interactive venue map with tappable areas. Each area has a text label and an icon, and the selected area is marked.                                           | Must         | Selecting another area moves the marker.                                           |
| **MP-03** | Panel for the selected area: name, opening hours and facilities.                                                                                              | Must         | The panel updates when another area is selected.                                   |
| **MP-04** | Area filter: All, Accessible, Quiet area.                                                                                                                     | Must         | Filters use the organizer app's defined criteria (section 6).                      |
| **MP-05** | Area types are distinguishable without color by default, using pattern or hatching plus icon and label. A color-blind-safe palette is available as an option. | Must         | Every area type can be told apart in a grayscale screenshot.                       |
| **MP-06** | Static area map only. No routing or live position in the prototype.                                                                                           | Must         | The map does not claim navigation. Copy and onboarding describe it as a venue map. |
| **MP-07** | Map for purchased events is cached for offline use.                                                                                                           | Should       | Opens in airplane mode for an event the visitor holds a ticket for.                |

### 7.8 Schedules, reminders and notifications (SC)

| **ID**    | **Requirement**                                                                                                                | **Priority** | **Acceptance criteria**                                                                                      |
|-----------|--------------------------------------------------------------------------------------------------------------------------------|--------------|--------------------------------------------------------------------------------------------------------------|
| **SC-01** | Session list showing time, session name and venue area.                                                                        | Must         | Tapping an area name opens that area on the map.                                                             |
| **SC-02** | Schedule change banner above the session list showing the session, new time and new location.                                  | Must         | Not conveyed by color alone. Shown prominently above the list.                                               |
| **SC-03** | Push notifications for schedule changes, event cancellation or postponement, request status changes and ticket status changes. | Must         | Notification includes vibration. Tapping opens the relevant screen. A banner also appears in the app.        |
| **SC-04** | Per-session "Remind me" toggle.                                                                                                | Should       | A reminder arrives before the session (proposed 15 minutes, confirm) as a local notification with vibration. |
| **SC-05** | In-app notification center with unread badge.                                                                                  | Deferred     |                                                                                                              |

### 7.9 Refund (RF) and wishlist (WL)

| **ID**    | **Requirement**                                                                          | **Priority** | **Acceptance criteria**                                                                                                                                                                                         |
|-----------|------------------------------------------------------------------------------------------|--------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **RF-01** | Refund request button on a ticket (mocked in the prototype).                             | Could        | Available for 2 days from purchase. The amount to be received is shown before confirmation. After the window, the button is inactive with an explanation. Whether the service fee is refunded is to be decided. |
| **RF-02** | For a cancelled event, the refund button stays available regardless of the 2-day window. | Could        | Event cancellation notice links directly to the refund action.                                                                                                                                                  |
| **WL-01** | Save and unsave events from the card and detail page, and view a saved list.             | Could        | No notifications in the prototype.                                                                                                                                                                              |

## 8. Non-functional requirements

| **ID**    | **Requirement**                                                                                                                                                                                               | **Priority** | **Acceptance criteria**                                                                                       |
|-----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------|---------------------------------------------------------------------------------------------------------------|
| **NF-01** | Accessibility: target WCAG 2.1 AA. Touch targets at least 48 dp. Text scales with system font size. All interactive elements have screen-reader (TalkBack) labels. No information is conveyed by color alone. | Must         | Checked on every screen before user testing.                                                                  |
| **NF-02** | Language and terminology: Indonesian UI with consistent terms.                                                                                                                                                | Must         | Ticket category is "Regular" on every screen, notification and data record.                                   |
| **NF-03** | Offline: cached tickets, Communication Cards and (for purchased events) maps and schedules.                                                                                                                   | Must         | Works with airplane mode on.                                                                                  |
| **NF-04** | Privacy: accessibility needs are private, shared only with the event's organizer and only after consent.                                                                                                      | Must         | Legal review of consent text and data handling (Indonesia PDP Law) before real users test with personal data. |
| **NF-05** | Platform: Android first, minimum Android version to be decided.                                                                                                                                               | Must         | Prototype runs on the agreed test devices.                                                                    |

## 9. Technical approach

These are recommendations for the prototype. They do not change the requirements above.

### 9.1 Approach

One repository (monorepo) with a shared package for logic and data shapes, and a separate UI for each app. The organizer web app is a desktop dashboard with tables, a map editor and a camera scanner, so sharing UI components with the mobile app would save little. Sharing the data contract from section 6 saves a lot, because it keeps both apps and the backend consistent.

### 9.2 Stack

| **Layer**               | **Choice**                                                                                                                                    | **Notes**                                                                                                                                                                                                                                                                                                                                   |
|-------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Language**            | JavaScript (ES modules) in all apps and packages                                                                                              | The shared contract uses zod schemas plus JSDoc types with checkJs turned on. Files can be converted to TypeScript one at a time later, starting with packages/shared.                                                                                                                                                                      |
| **Mobile framework**    | Expo (SDK 58 stable) with Expo Router                                                                                                         | Avoid the SDK 59 beta. Its stable release is planned for early January. Use EAS development builds.                                                                                                                                                                                                                                         |
| **Mobile UI**           | Gluestack UI v5 (styled with NativeWind, which uses Tailwind)                                                                                 | Pin the version and test its setup command in a JavaScript project early. Its docs describe WAI-ARIA and desktop screen-reader testing, so plan your own TalkBack testing (NF-01).                                                                                                                                                          |
| **Data and offline**    | TanStack Query with a persisted cache (AsyncStorage or MMKV)                                                                                  | Supports offline tickets, maps and schedules (TK-05, NF-03).                                                                                                                                                                                                                                                                                |
| **Forms and state**     | react-hook-form + zod, Zustand                                                                                                                | Zod schemas are shared with the web app.                                                                                                                                                                                                                                                                                                    |
| **Venue map**           | react-native-svg                                                                                                                              | Supports patterns and hatching for non-color cues (MP-05). Maps are stored as area data, not images.                                                                                                                                                                                                                                        |
| **Tickets and screen**  | react-native-qrcode-svg, expo-keep-awake, expo-haptics                                                                                        | QR display, screen stays awake in Large Screen mode (CC-04), vibration on alerts.                                                                                                                                                                                                                                                           |
| **Text-to-speech**      | expo-speech                                                                                                                                   | Uses voices installed on the device. Test Indonesian on several Android phones (CC-05).                                                                                                                                                                                                                                                     |
| **Notifications**       | expo-notifications                                                                                                                            | Local notifications for reminders. Push for schedule changes needs a development build, since Expo Go does not support push from SDK 53, and FCM credentials for release builds.                                                                                                                                                            |
| **Backend and sign-in** | Supabase: Postgres, Google sign-in, Realtime, Edge Functions                                                                                  | Row-level security protects private accessibility data (NF-04). Firebase is an alternative.                                                                                                                                                                                                                                                 |
| **Payments (decided)**  | Midtrans Sandbox, using Snap in an in-app WebView (react-native-webview)                                                                      | Midtrans has no official React Native SDK and recommends a WebView for hybrid apps. An Edge Function creates the Snap token, so the secret server key never ships in the app, and receives the payment status webhook. After payment, the app returns automatically and shows the status confirmed by the backend, not by the page (CK-03). |
| **Organizer web**       | Next.js + Tailwind + shadcn/ui                                                                                                                | Vite + React is a simpler alternative for an admin-only panel. Gluestack v5 does not currently support Next.js.                                                                                                                                                                                                                             |
| **Web check-in**        | html5-qrcode or a ZXing-based React component                                                                                                 | Browser camera access requires HTTPS.                                                                                                                                                                                                                                                                                                       |
| **Web map editor**      | SVG with area tagging (or react-konva)                                                                                                        | Writes the same area data the mobile map draws.                                                                                                                                                                                                                                                                                             |
| **Tooling**             | npm or Yarn workspaces (Turborepo optional), Jest + React Native Testing Library, ESLint with eslint-plugin-react-native-a11y, GitHub Actions | The lint plugin catches missing accessibility labels early.                                                                                                                                                                                                                                                                                 |
| **Hosting**             | EAS Build (Android), Vercel (web), Supabase (backend)                                                                                         |                                                                                                                                                                                                                                                                                                                                             |

### 9.3 Repository structure

Feature folders mirror the requirement groups: events (EV), checkout (CK), accessibility (AP), tickets (TK), communication (CC), venue-map (MP) and schedule (SC). Start with mobile and shared, and add organizer-web and supabase when you begin them.

```text
temuramah/
|-- apps/
|   |-- mobile/                 Visitor app (Expo)
|   |   |-- app/                Screens and navigation (Expo Router)
|   |   |   |-- (tabs)/         Home, My Tickets, Profile
|   |   |   |-- events/[id]     Event detail
|   |   |   |-- checkout/
|   |   |   |-- tickets/[id]    QR ticket
|   |   |   |-- communication/  Communication Cards, Staff Reply
|   |   |   `-- map/[eventId]   Venue map
|   |   |-- src/
|   |   |   |-- features/       events, checkout, tickets, accessibility,
|   |   |   |                   communication, venue-map, schedule
|   |   |   |-- components/     Shared UI built on Gluestack
|   |   |   |-- services/       API client, notifications, offline storage
|   |   |   |-- content/        Card labels and message templates (CC-08)
|   |   |   |-- theme/          Colors, contrast, text sizes
|   |   |   `-- hooks/
|   |   `-- assets/
|   `-- organizer-web/          Organizer app (Next.js)
|       `-- src/
|           |-- features/       events, accessibility, venue-map, schedule,
|           |                   requests, check-in
|           |-- components/
|           `-- services/
|-- packages/
|   `-- shared/
|       |-- schemas/            zod schemas and JSDoc types: Event, Ticket,
|       |                       AccessibilityRequest, Session
|       |-- constants/          Accessibility checklist, request statuses,
|       |                       ticket statuses
|       `-- mock-data/          Seed data until the backend is connected
|-- supabase/
|   |-- migrations/             Database tables and security rules
|   `-- functions/              create-snap-token, midtrans-webhook
|-- docs/                       PRDs and decision notes
|-- package.json                Workspaces configuration
`-- jsconfig.json               Shared editor and type-check settings
```

### 9.4 Technical notes and risks

- **Payments need a server from day one.** Creating a Snap payment and receiving its status both need the secret key, so the Supabase functions are required even in the prototype (CK-03).
- **The payment page is Midtrans's, not ours.** Snap runs in a WebView, so test it with TalkBack and large text (NF-01), and make sure the app handles the user closing the page or going back before paying (pending or failure state).
- **Push notifications need a development build.** Plan the EAS setup early. Google sign-in with the native library also needs one (SC-03, AU-01).
- **UI is built twice.** Gluestack v5 does not support Next.js today, so the web app uses shadcn/ui. If you later want one codebase, a universal Expo app is an alternative, with the limits of react-native-web for desktop dashboards.
- **Without TypeScript, the shared contract is the main risk.** Mismatched field names or statuses between apps appear at runtime, not in the editor. Mitigate with zod validation, JSDoc checks and a few tests for shared logic such as the cost total and ticket status rules.

## 10. Open items

- Number and recruitment of test participants per group.
- Maximum tickets per order (proposed 5).
- Whether the service fee is refunded.
- Reminder lead time (proposed 15 minutes).
- Accessibility filters: match all selected or any selected (proposed all).
- Legal review of consent text and handling of accessibility data.
- Native review of the Indonesian copy by deaf and non-verbal users.
- Minimum Android version and test device list.
- Confirm Supabase as the backend (Firebase is the alternative).
- Which Gluestack UI version to pin, and whether its setup works in a JavaScript project.
- Whether Expo SDK 59 is adopted after its stable release.
- Whether the Snap payment page is usable with TalkBack and large text, and which payment methods to enable in the sandbox.
- Whether to keep a mock payment page as a fallback for usability sessions.

## 11. Changes since v0.1

| **Change**                                                                                                                        | **Reason**                                                                                                                 |
|-----------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------|
| Added hypotheses and a prioritized MVP table.                                                                                     | A prototype needs to say what it is testing.                                                                               |
| Added Staff Reply mode, interpreter, captioning and visual alert info.                                                            | v0.1 covered only visitor-to-staff communication, which leaves deaf visitors unable to receive staff answers.              |
| One QR per ticket instead of per order.                                                                                           | A single one-time QR for several tickets would block group entry.                                                          |
| Accessibility form is per ticket, saved, and returns a status.                                                                    | Closes the loop so visitors know if their needs will be met.                                                               |
| Added requirements for filters, wishlist and offline.                                                                             | These were in the MVP list but had no requirements.                                                                        |
| Added section 6, dependencies on the organizer web app.                                                                           | The user app relies on organizer data and actions.                                                                         |
| Added event cancellation handling.                                                                                                | v0.1 covered only session schedule changes.                                                                                |
| Map described as a static venue map.                                                                                              | The v0.1 intro implied navigation that the requirements did not deliver.                                                   |
| Added IDs, priorities and acceptance criteria. Fixed typos and mixed language.                                                    | Makes the requirements testable.                                                                                           |
| v0.3: Added section 9, technical approach, with the stack and repository structure.                                               | Records the stack decisions: shared logic with separate UIs, JavaScript, Supabase, and Midtrans through a server function. |
| v0.4: Decided on Midtrans Sandbox with Snap in an in-app WebView. Updated the stack table, CK-03, technical notes and open items. | Midtrans has no official React Native SDK. The WebView route is the one it recommends for hybrid apps.                     |
