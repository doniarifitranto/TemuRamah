# TemuRamah mobile redesign directions

**Scope:** the visitor app on Android and iPhone. These are design options, not approved implementation work. The organizer dashboard can receive a related system after the mobile direction is chosen.

## What the system must do

TemuRamah helps visitors discover accessible events, understand the full ticket cost, book, show a ticket at entry, find event facilities, and communicate without speech. A visitor may need a communication card quickly, without an account or connection. The interface is in Indonesian. Accessibility details and ticket status must be expressed in text as well as colour.

Across all directions, use a consistent page header, type scale, spacing, image treatment, button hierarchy, status language, icon family, and loading/empty/error patterns. Give each screen one clear primary action. Keep the three bottom destinations familiar: Jelajah, Tiket saya, Profil. Support iPhone safe areas and gestures as well as Android system Back, 48 dp targets, scalable text, reduced motion, and high contrast. Keep the total price, consent for sharing needs, and sandbox payment status explicit.

## Option A — Pocket programme

**Idea:** A small, beautifully typeset event programme that leads from discovery to admission. It feels cultural and welcoming without turning the app into a poster.

- **Palette:** warm ivory `#F6F1E6`, deep ink blue `#17293D`, clay `#DD6341`, and saffron `#E6B84C`. Dark mode uses ink blue surfaces and warm light text, retaining the same role hierarchy.
- **Type and layout:** a restrained display face for event titles, sturdy system text for controls and details. Thin rules divide sections; generous space gives one event priority at a time.
- **Signature move:** a compact date spine appears on event cards, detail schedules, and the booked ticket summary. It conveys time and progression without adding another card layer.
- **Home:** brand and page title, search and filters, then one featured event with a contained image, date, city, starting price, and an access summary. Additional events follow in a simpler list.
- **Event detail and checkout:** the hero image fits its frame without hiding critical content. Time, venue, access, ticket price and service fee form a readable sequence. A fixed booking bar presents the full amount and next action.
- **Ticket and event day:** a single entry per order shows quantity and status. The QR view is visually quiet and high contrast; the map and schedule use the same date and information hierarchy.
- **Communication and profile:** communication cards are large and direct, with the message as the focal point. Profile settings use the same rules and type roles rather than a separate card style.
- **Risk:** if the printed character is overdone, checkout and status screens could feel decorative or slow. Keep controls native and the content order task led.

## Option B — Clear wayfinding (blue and ivory)

**Idea:** The clarity of well made venue signage carried through the whole visitor journey. Every step, status and accessible facility is easy to find at a glance.

- **Palette:** ivory `#FAF8F2` for page backgrounds, white `#FFFFFF` for content surfaces, soft black `#20262B` for primary text, slate `#59636B` for secondary text, and blue `#0072B2` for interactive accents and primary actions. Pale blue `#EAF4FA` marks selected or informative surfaces; cool grey `#D9E0E3` defines borders. Error, warning and success colours are reserved for those states and always paired with text and icons.
- **Type and layout:** a strong sans serif hierarchy, short labels, wide touch targets, simple surfaces and limited nesting. Information is grouped by the question a visitor has at that moment.
- **Signature move:** one consistent icon, word and pattern legend for access features. It links event cards, event details and the venue map without pretending to provide live navigation.
- **Home:** search and access filters stay prominent; a featured event shows the information needed to decide immediately. Secondary recommendations sit below the first screen.
- **Event detail and checkout:** sections answer “When?”, “Where?”, “Can I attend comfortably?”, and “What will I pay?” in order. The total and booking action remain visible.
- **Ticket and event day:** status, time, entry location and QR action lead. Changes to schedule or access arrangements are shown as a labeled notice, never by colour alone.
- **Communication and profile:** the help entry is always discoverable where it does not cover a primary action. Communication messages stay high contrast; settings read as a short, predictable list.
- **Risk:** this is the most familiar direction and could feel institutional. Real event imagery, warm Indonesian wording and a confident brand mark must supply its personality. Blue should identify actions and selection, not fill every card.

### Proposed colour roles

| Role | Hex | Use |
| --- | --- | --- |
| Page background | `#FAF8F2` | Warm, quiet base across tabs |
| Content surface | `#FFFFFF` | Event cards, forms, ticket information |
| Primary text | `#20262B` | Titles and body copy |
| Secondary text | `#59636B` | Supporting details and captions |
| Accent | `#0072B2` | Primary buttons, selected controls, links |
| Accent surface | `#EAF4FA` | Selected filters, informative highlights |
| Border | `#D9E0E3` | Separators and input outlines |

White text on the blue accent has a 5.19:1 contrast ratio. Blue text on ivory has 4.88:1; slate text on ivory has 5.78:1. These pairings meet the 4.5:1 target for normal-sized text. A dark theme should use separate tested surface and text roles instead of simply inverting these values.

## Option C — Refined TemuRamah

**Idea:** Keep the current charcoal and yellow recognition, but rebuild the system with strict consistency. This is the lowest change to existing brand assets.

- **Palette:** current charcoal `#151B20`, yellow `#F5CF63`, off white `#F3F5F4`, and white surfaces. Define semantic light and dark roles so the tab bar, headers and content never conflict.
- **Type and layout:** one shared header, type scale, spacing rhythm, card shape and button hierarchy. Reduce repeated banners and nested panels.
- **Signature move:** a small TemuRamah pattern, derived from the existing brand mark, appears only in identity moments such as signed out tickets, auth and empty states.
- **Home:** familiar search, categories and event cards, with fewer items above the fold and more consistent image proportions.
- **Event detail and checkout:** preserve the current navigation and content, but reorder for easier scanning and place the full cost next to the booking action.
- **Ticket and event day:** make order quantity, status and QR prominent; use the same surface and header rules as other tabs.
- **Communication and profile:** reserve the strongest contrast for messages shown to staff, while profile settings use the common component system.
- **Risk:** it fixes inconsistency but may still feel close to the current app rather than like a new chapter.

## Recommendation

**Option B, in blue and ivory,** is the strongest fit for the product's accessibility and event day tasks and reflects the preferred neutral palette. **Option A** is the more distinctive brand direction if a warmer cultural feel matters more. Option C is a sensible choice only if retaining today's look is the priority.

Whichever direction is selected, validate the system on the same five screens first: home, event detail, My Tickets (signed out and signed in), full screen communication card, and profile. Review light and dark, loading, empty, offline, error, long Indonesian text and larger system text before extending it to every route.
