# TemuRamah: Organizer Web App (PRD)

Event management, accessibility information and visitor check-in (prototype)

| Item              | Detail                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| Version           | 0.1 (first draft)                                                                                |
| Date              | 21 December 2026                                                                                 |
| Scope of this PRD | Organizer web app only. The visitor mobile app is covered in the user app PRD (v0.4).            |
| Related document  | TemuRamah: User Mobile App (PRD) v0.4. Its section 6 is the interface contract this PRD fulfils. |
| Stage             | Prototype. Items marked "proposed" are my suggestions to confirm.                                |

## Contents

- [1. Overview](#1-overview)
- [2. Prototype goals and hypotheses](#2-prototype-goals-and-hypotheses)
- [3. Users and roles](#3-users-and-roles)
- [4. Assumptions and constraints](#4-assumptions-and-constraints)
- [5. MVP scope](#5-mvp-scope)
- [6. Shared definitions and data contract](#6-shared-definitions-and-data-contract)
- [7. Functional requirements](#7-functional-requirements)
- [8. Non-functional requirements](#8-non-functional-requirements)
- [9. Technical approach](#9-technical-approach)
- [10. Open items](#10-open-items)

## 1. Overview

The organizer web app is where event organizers and venue staff create events, describe the facilities that make an event accessible, draw the venue map, publish schedule changes, respond to visitors' accessibility requests and check visitors in at the door.

The visitor app is only as useful as the information organizers put in. Accessibility tags, map areas and schedule changes all come from this app, so it is designed to make complete and accurate accessibility information easy to enter and hard to skip.

### Purpose

- Let organizers create and publish events with complete, consistent accessibility information.
- Let organizers draw a venue map that the visitor app can show with labels, icons and patterns.
- Let organizers publish schedule changes, cancellations and postponements that reach ticket holders.
- Let organizers see and answer visitors' accessibility requests before the event.
- Let staff check visitors in by QR code without needing the visitor to speak, and see which needs to prepare for.

## 2. Prototype goals and hypotheses

This is a prototype, so its job is to learn. Thresholds are proposals to confirm before testing.

| ID  | Hypothesis                                                                                                                                                               | How we will measure it (proposed)                                                                               | Related requirements                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| OH1 | Organizers can create and publish a complete event, including the accessibility checklist and a venue map, without help.                                                 | Task completed unaided. First event created in 30 minutes or less. Number of publish-validation errors hit.     | OEV-02, OEV-05, OAF-01, OMP-02, OMP-03 |
| OH2 | Check-in staff can check visitors in with only the scanner, understand every result (including Already Used) and see flagged needs, without asking the visitor to speak. | Scans handled correctly. Check-in takes 10 seconds or less per visitor. Staff report understanding each result. | OCI-01 to OCI-05                       |
| OH3 | Organizers can find a new accessibility request and set its status quickly.                                                                                              | Found and answered in 2 minutes or less.                                                                        | ORQ-01, ORQ-02                         |

**Test participants:** to be decided (proposed: 3 to 5 event organizers or venue staff).

## 3. Users and roles

| Role            | Description                                                                                                                       | Priority |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------- |
| Organizer admin | Creates and manages their own events: details, accessibility checklist, venue map, schedule, requests, check-in.                  | Must     |
| Check-in staff  | Invited by an organizer admin for specific events. Uses the scanner and sees ticket status and flagged needs. Cannot edit events. | Should   |

**Out of scope for this prototype:** platform administrator (for example, verifying accessibility information), finance and payouts, and multi-organization team management.

## 4. Assumptions and constraints

- Web app, desktop first. It must also work at tablet width, because staff may scan from a tablet or phone browser.
- Check-in scanning uses the browser camera, which needs HTTPS and the user's permission.
- The scanner needs an internet connection (as assumed in the user app PRD).
- The UI language is Indonesian.
- Built with Next.js, Tailwind and shadcn/ui, in JavaScript, on the same Supabase backend and shared package as the visitor app (see section 9).
- There is a single ticket category, "Regular".
- Payments are handled in the visitor app through Midtrans Sandbox. The organizer app does not process payments or payouts in the prototype.
- Indonesia has three time zones (WIB, WITA, WIT). Event times are stored with the event's time zone.

## 5. MVP scope

Priority key: Must = needed to test the hypotheses. Should = include if time allows. Could = simple version if time allows. Deferred = not in the prototype.

| Feature                                                                              | Priority | Prototype note                                              |
| ------------------------------------------------------------------------------------ | -------- | ----------------------------------------------------------- |
| Organizer sign-in                                                                    | Must     | Method to be decided.                                       |
| Dashboard with event list and counts                                                 | Must     | Sold, checked in, requests waiting.                         |
| Create, edit, publish, cancel and postpone events                                    | Must     | Publish needs a complete checklist and a Registration area. |
| Accessibility checklist with defined criteria                                        | Must     | Six features, each answered Available or Not available.     |
| Venue map editor                                                                     | Must     | Rectangle areas with type, hours and facilities.            |
| Sessions and schedule change publishing                                              | Must     | Triggers push and banner in the visitor app.                |
| Accessibility requests inbox with status                                             | Must     | Received, Confirmed, Can't accommodate.                     |
| QR check-in scanner with manual code entry                                           | Must     | Shows needs flagged on the ticket.                          |
| Check-in staff accounts                                                              | Should   | Otherwise staff share an organizer login in the prototype.  |
| Ticket list and sales summary                                                        | Should   | Read-only.                                                  |
| Floor plan image background for the map                                              | Should   |                                                             |
| Undo check-in                                                                        | Should   | Admin only, with reason.                                    |
| Event preview, cover image, duplicate event, CSV export, refund requests view (mock) | Could    |                                                             |
| Polygon map areas                                                                    | Could    |                                                             |
| Emergency broadcast to ticket holders                                                | Deferred | Later phase, matches the user app PRD.                      |
| Analytics, ticket categories, payouts, platform admin verification                   | Deferred |                                                             |

## 6. Shared definitions and data contract

These definitions are shared with the visitor app. They should live in `packages/shared` so both apps and the backend use the same values. Everything here is proposed.

### 6.1 Accessibility checklist criteria

Every event answers each item as Available or Not available, with an optional note. "Available" is only correct if the criterion is true.

| Feature                   | Mark "Available" only if                                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wheelchair access         | A step-free route (ramp, lift or level ground) exists from the entrance to the main event area, the Registration area and an accessible restroom. |
| Sign-language interpreter | An interpreter is booked for at least one session. The note says which sessions.                                                                  |
| Captioning                | Spoken content has live or pre-made captions or a text display. The note says which sessions.                                                     |
| Quiet area                | A lower-noise space is open during the event and appears on the map as type Quiet area.                                                           |
| Accessible restroom       | A restroom with step-free entry and room for a wheelchair is available and appears on the map as type Accessible restroom.                        |
| Visual alerts             | Announcements and emergency signals are also given visually (screens, lights or staff signs), not only by sound.                                  |

These criteria should be reviewed with disability organizations and checked against local accessibility regulations before real use.

### 6.2 Venue map area types

A fixed list, so the visitor app can give every type its own icon and pattern (user app MP-05). Organizers pick a type and cannot invent new ones.

Registration, Main area or stage, Seating, Priority seating, Restroom, Accessible restroom, Quiet area, Food and drink, First aid, Entrance or exit, Other.

Each area also has: a name, "accessible" yes or no (used by the visitor app's Accessible filter), opening hours, and facilities chosen from a fixed list (step-free access, priority seating, drinking water, charging point, information desk, interpreter point, first aid) plus an optional note.

### 6.3 Statuses

| Object                | Statuses                                                                                                              |
| --------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Event                 | Draft, Published, Postponed, Cancelled, Ended                                                                         |
| Ticket                | Valid, Used, Refunded, Cancelled. A second scan of a Used ticket shows "Already Used" in the scanner and visitor app. |
| Accessibility request | Received, Confirmed, Can't accommodate                                                                                |

### 6.4 Data shapes

- **Event:** id, organizerId, name, description, startsAt, endsAt, timeZone, city, venueName, address, price (IDR), serviceFee (IDR, platform setting), capacity, status, accessibility (feature, available yes or no, note), ticketCategory ("Regular").
- **Session:** id, eventId, name, startsAt, endsAt, areaId.
- **ScheduleChange:** id, sessionId, newStartsAt, newAreaId, note, publishedAt.
- **Area:** id, eventId, name, type, accessible, openingHours, facilities, geometry (points in coordinates from 0 to 1 relative to the map canvas).
- **Ticket:** id, code (TR-year-number), orderId, eventId, userId, status, usedAt, usedBy.
- **AccessibilityRequest:** id, ticketId, needs, status, updatedAt, updatedBy.

### 6.5 What the visitor app consumes, and what organizer actions trigger

| Organizer action                         | Who is notified             | Visitor app requirement |
| ---------------------------------------- | --------------------------- | ----------------------- |
| Publish a schedule change                | Ticket holders of the event | SC-02, SC-03            |
| Cancel or postpone an event              | Ticket holders              | SC-03, RF-02            |
| Change date or location after publishing | Ticket holders              | SC-03                   |
| Set an accessibility request status      | The holder of that ticket   | AP-04, SC-03            |
| Check-in marks a ticket Used             | The holder of that ticket   | SC-03, TK-04            |

Event data, the accessibility checklist and the map areas feed the visitor app's listing, filters, event detail and map (EV-01 to EV-05, MP-01 to MP-04).

## 7. Functional requirements

Requirement IDs start with "O" so they do not clash with the visitor app's IDs.

### 7.1 Sign-in and roles (OAU)

| ID     | Requirement                                                      | Priority | Acceptance criteria                                                                                                 |
| ------ | ---------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------- |
| OAU-01 | Organizers sign in and out.                                      | Must     | Every page except sign-in needs a signed-in user. Sign-in method to be decided (proposed: email and password).      |
| OAU-02 | An organizer admin manages only their own events.                | Must     | Other organizers' events are not visible. This is enforced in the database, not only in the screens.                |
| OAU-03 | An organizer admin can invite check-in staff to specific events. | Should   | Staff can open the check-in page and ticket status for assigned events only. Staff cannot open event editing pages. |

### 7.2 Dashboard and events (OEV)

| ID     | Requirement                                                                                                                                                                          | Priority | Acceptance criteria                                                                                                                                                                                               |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OEV-01 | Dashboard lists the organizer's events with status, date, tickets sold, tickets checked in and requests waiting.                                                                     | Must     | Counts match the ticket and request data.                                                                                                                                                                         |
| OEV-02 | Create and edit an event: name, description, start and end date and time, time zone (WIB, WITA or WIT, default WIB), city, venue name and address, ticket price in IDR and capacity. | Must     | Required fields are checked with clear text errors. Price and capacity are whole numbers above 0. The ticket category is always "Regular".                                                                        |
| OEV-03 | Show the service fee and the total visitor price per ticket, read-only.                                                                                                              | Must     | The organizer cannot change the service fee. Who sets it is an open item.                                                                                                                                         |
| OEV-04 | Event statuses: Draft, Published, Postponed, Cancelled, Ended.                                                                                                                       | Must     | Only Published events appear in the visitor app. An event becomes Ended after its end time (proposed).                                                                                                            |
| OEV-05 | Publish validation.                                                                                                                                                                  | Must     | An event cannot be published until required fields are complete, every checklist item is answered (OAF-01) and the map has a Registration area (OMP-03). Missing items are listed in text with links to fix them. |
| OEV-06 | Cancel or postpone an event.                                                                                                                                                         | Must     | Cancel sets Cancelled. Postpone sets Postponed with a new date or "to be announced". Both need a confirmation step, show the notification text first, and notify ticket holders. Status changes are recorded.     |
| OEV-07 | Editing date, time or location after publishing notifies ticket holders. Price cannot change after the first ticket is sold (proposed).                                              | Should   | A confirmation says ticket holders will be notified.                                                                                                                                                              |
| OEV-08 | Preview the event as visitors see it.                                                                                                                                                | Could    | Shows the card and detail view.                                                                                                                                                                                   |
| OEV-09 | Upload a cover image.                                                                                                                                                                | Could    |                                                                                                                                                                                                                   |
| OEV-10 | Duplicate an event.                                                                                                                                                                  | Could    | Copies details, checklist, map and sessions as a new Draft.                                                                                                                                                       |

### 7.3 Accessibility facilities (OAF)

| ID     | Requirement                                                               | Priority | Acceptance criteria                                                                                               |
| ------ | ------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| OAF-01 | Accessibility checklist per event with the six features in 6.1.           | Must     | Each is answered Available or Not available, with an optional note. The criterion text appears next to each item. |
| OAF-02 | The checklist feeds the visitor app tag, icons, filters and feature list. | Must     | After saving, the visitor app listing shows the new answers.                                                      |
| OAF-03 | Link interpreter and captioning to the sessions that have them.           | Could    |                                                                                                                   |
| OAF-04 | Warn when the checklist and the map disagree.                             | Should   | For example, "Quiet area: Available" with no Quiet area on the map shows a warning.                               |

### 7.4 Venue map editor (OMP)

| ID     | Requirement                                                                           | Priority | Acceptance criteria                                                                                                                        |
| ------ | ------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| OMP-01 | Upload a floor plan image as the map background.                                      | Should   | PNG or JPG. Size limit to be decided.                                                                                                      |
| OMP-02 | Draw rectangular areas on a canvas. Move, resize and delete them.                     | Must     | Areas are saved in coordinates from 0 to 1 so the visitor app can draw them on any screen size.                                            |
| OMP-03 | Each area has a name, type, accessible yes or no, opening hours and facilities (6.2). | Must     | Name and type are required. At least one Registration area is required to publish, because the visitor's QR ticket tells them to go to it. |
| OMP-04 | Polygon areas.                                                                        | Could    |                                                                                                                                            |
| OMP-05 | Preview the map as visitors see it, including icons and patterns.                     | Should   |                                                                                                                                            |
| OMP-06 | Areas used by sessions are protected.                                                 | Must     | Deleting an area used by a session is blocked, or asks the organizer to choose another area first.                                         |

### 7.5 Sessions and schedule changes (OSC)

| ID     | Requirement                                                                                     | Priority | Acceptance criteria                                                                                                                                      |
| ------ | ----------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OSC-01 | Add, edit and remove sessions with name, start, end and venue area.                             | Must     | Times fall within the event dates. The area is chosen from the map areas.                                                                                |
| OSC-02 | Publish a schedule change for a session: new time and/or new area, with an optional short note. | Must     | A preview shows what visitors will see (session, new time, new location). On publishing, ticket holders get a push notification and a banner in the app. |
| OSC-03 | Change history per session.                                                                     | Should   | Shows who changed what and when.                                                                                                                         |
| OSC-04 | Notification text uses Indonesian templates stored as editable content.                         | Should   | Text can change without changing app logic.                                                                                                              |

### 7.6 Accessibility requests (ORQ)

| ID     | Requirement                                                                                     | Priority | Acceptance criteria                                                                                          |
| ------ | ----------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------ |
| ORQ-01 | Inbox of requests for each event: ticket code, needs requested, time submitted, status.         | Must     | Newest first. Filter by status and by need. A waiting count appears on the dashboard.                        |
| ORQ-02 | Set a request's status: Received (default), Confirmed or Can't accommodate.                     | Must     | Status shows as text plus icon, not color alone. Each change sends a push notification to the ticket holder. |
| ORQ-03 | Only the event's organizer admin and assigned staff can see requests.                           | Must     | The needs are never shown on any other screen or to other organizers.                                        |
| ORQ-04 | Summary counts by need, for planning (for example, wheelchair spaces and interpreter requests). | Should   |                                                                                                              |
| ORQ-05 | Highlight requests waiting longer than 3 days (proposed).                                       | Should   |                                                                                                              |
| ORQ-06 | Add a short note to the visitor when setting Can't accommodate.                                 | Could    | The visitor app does not show notes yet, so this needs a change in the user app PRD.                         |

### 7.7 Check-in (OCI)

| ID     | Requirement                                                                                                                                                          | Priority | Acceptance criteria                                                                                                   |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------- |
| OCI-01 | Check-in page for each event with a camera QR scanner in the browser.                                                                                                | Must     | Needs HTTPS and camera permission. If permission is denied, a clear message explains how to allow it.                 |
| OCI-02 | Show each scan result in large text with an icon: Valid (checked in), Already Used (with the time of the first scan), Not found, Cancelled or Refunded, Wrong event. | Must     | Results are never conveyed by color alone. Staff can move to the next scan in one action.                             |
| OCI-03 | Marking a ticket Used is atomic.                                                                                                                                     | Must     | If two devices scan the same ticket at once, exactly one gets Valid. The check is done on the server.                 |
| OCI-04 | Enter a ticket code by hand (TR-year-number) when the QR will not scan.                                                                                              | Must     | Gives the same result states as scanning. This is the fallback promised in user app TK-03.                            |
| OCI-05 | On a Valid or Already Used result, show the accessibility needs on that ticket (for example wheelchair, priority seating, text-based communication).                 | Must     | Shown only on the scan result screen to signed-in staff and not stored on the device. Proposed, needs privacy review. |
| OCI-06 | Without an internet connection, show "No connection" and make no assumption about the ticket.                                                                        | Must     | A scan made offline is never recorded as valid.                                                                       |
| OCI-07 | Live counters: checked in out of total tickets.                                                                                                                      | Should   |                                                                                                                       |
| OCI-08 | Undo a check-in (admin only, with a reason).                                                                                                                         | Should   | The ticket returns to Valid and the action is logged.                                                                 |
| OCI-09 | Optional sound and vibration feedback.                                                                                                                               | Could    | A toggle on the check-in page.                                                                                        |

### 7.8 Tickets and reporting (OTL)

| ID     | Requirement                                                                                | Priority | Acceptance criteria                           |
| ------ | ------------------------------------------------------------------------------------------ | -------- | --------------------------------------------- |
| OTL-01 | Ticket list for each event: code, status, purchase time, check-in time, has-requests flag. | Should   | Searchable by ticket code.                    |
| OTL-02 | Sales summary: tickets sold and remaining capacity.                                        | Should   | Read-only.                                    |
| OTL-03 | Export the ticket list as CSV.                                                             | Could    |                                               |
| OTL-04 | View refund requests (mocked).                                                             | Could    | Matches the mocked refund in the visitor app. |

## 8. Non-functional requirements

| ID     | Requirement                                                                                                                                                    | Priority | Acceptance criteria                                                                                 |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------- |
| ONF-01 | Accessibility: WCAG 2.1 AA target. Everything works by keyboard and has screen-reader labels. Nothing is conveyed by color alone.                              | Must     | Checked on every screen before user testing. Organizers and staff may themselves have disabilities. |
| ONF-02 | Language: Indonesian UI with consistent terms.                                                                                                                 | Must     | Terms match the visitor app (for example, "Regular", "Already Used").                               |
| ONF-03 | Browsers: current Chrome and Edge on desktop. The check-in page also works on Android Chrome and iOS Safari. Layout works down to tablet width.                | Must     | Tested on the agreed devices.                                                                       |
| ONF-04 | Security and privacy: HTTPS only, row-level security, roles enforced on the server. Accessibility needs are shared only with that event's organizer and staff. | Must     | Legal review of consent text and data handling (Indonesia PDP Law) before real users' data is used. |
| ONF-05 | Time: times are stored with the event's time zone and shown in it.                                                                                             | Must     | An event in WITA shows WITA times to organizers and visitors.                                       |
| ONF-06 | Performance: a scan result appears within 2 seconds on a normal mobile connection (proposed).                                                                  | Should   |                                                                                                     |
| ONF-07 | Audit: status changes and check-in actions are logged with who and when.                                                                                       | Should   |                                                                                                     |

## 9. Technical approach

Recommendations for the prototype. They follow the user app PRD (section 9).

| Layer         | Choice                                                                              | Notes                                                                                     |
| ------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Language      | JavaScript                                                                          | Zod schemas and JSDoc types from `packages/shared`, shared with the visitor app.          |
| Framework     | Next.js (App Router)                                                                | Vite and React is a simpler alternative for an admin-only app.                            |
| UI            | Tailwind and shadcn/ui                                                              | Gluestack v5 does not currently support Next.js.                                          |
| Backend       | Supabase: Auth, Postgres with row-level security, Storage, Realtime, Edge Functions | Row-level security enforces OAU-02 and ORQ-03 in the database.                            |
| Check-in      | `html5-qrcode` or a ZXing-based React component, plus an Edge Function              | The function does the atomic mark-as-Used (OCI-03). Test iOS Safari camera support early. |
| Notifications | An Edge Function that sends push notifications to ticket holders                    | Triggered by schedule changes, cancellations, request status changes and check-ins (6.5). |
| Map editor    | SVG with area tagging, or `react-konva`                                             | Saves areas in coordinates from 0 to 1 for the visitor app's `react-native-svg` map.      |
| Hosting       | Vercel (web), Supabase (backend)                                                    |                                                                                           |

Suggested structure, inside the shared monorepo from the user app PRD:

```text
apps/organizer-web/
|-- app/                    Pages and routes (Next.js App Router)
|   |-- sign-in/
|   |-- dashboard/
|   `-- events/[id]/        details, accessibility, map, schedule,
|                           requests, check-in, tickets
|-- src/
|   |-- features/           auth, events, accessibility, venue-map,
|   |                       schedule, requests, check-in, tickets
|   |-- components/          Shared UI built on shadcn/ui
|   |-- services/            Supabase client and data access
|   `-- content/             Notification templates (OSC-04)
`-- public/

supabase/functions/
|-- check-in/               Atomic scan handling
`-- send-push/              Notifications to ticket holders
```

Feature folders mirror the requirement groups: OAU, OEV, OAF, OMP, OSC, ORQ, OCI and OTL.

## 10. Open items

- Organizer sign-in method (proposed: email and password through Supabase).
- Who sets the service fee (proposed: a platform setting, read-only here).
- Whether showing needs on the scan result (OCI-05) is acceptable under the PDP Law and the consent text, and whether staff should see all needs or only on-site ones.
- Review of the accessibility criteria (6.1) by disability organizations and against local regulations.
- QR content: ticket code only, or a signed token the scanner verifies. Decide with the backend design.
- Postponement policy: when ticket holders can refund, and whether that needs a user app change.
- Sold-out and capacity handling in the visitor app, now that organizers set a capacity.
- Session cancellation: the user app PRD only covers changes of time or place.
- Visitor-facing notes for Can't accommodate (ORQ-06), which need a user app change.
- Map editor scope: rectangles only for the prototype, and floor plan file size limits.
- Whether staff accounts (OAU-03) are in the prototype or share an organizer login.
- Browsers and devices for the scanner test list.
- Number and recruitment of test participants.
