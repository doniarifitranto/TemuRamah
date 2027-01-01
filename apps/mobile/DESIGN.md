---
name: TemuRamah Mobile
description: Clear wayfinding for accessible event discovery and admission.
colors:
  ivory-ground: "#faf8f2"
  white-surface: "#ffffff"
  soft-black: "#20262b"
  slate-text: "#59636b"
  blue-accent: "#0072b2"
  blue-soft: "#eaf4fa"
  cool-border: "#d9e0e3"
  navy-communication: "#12384c"
  dark-ground: "#121e26"
  dark-surface: "#1c2b34"
  dark-text: "#f4f7f8"
  dark-muted: "#b9c9d1"
  dark-border: "#40525d"
  dark-accent: "#81c9f1"
typography:
  screen-title:
    fontSize: "30px"
    fontWeight: 700
    lineHeight: "37px"
    letterSpacing: "-0.6px"
  section-title:
    fontSize: "21px"
    fontWeight: 600
    lineHeight: "28px"
  body:
    fontSize: "15px"
    lineHeight: "23px"
  supporting:
    fontSize: "14px"
    lineHeight: "21px"
rounded:
  small: "8px"
  medium: "12px"
  large: "16px"
spacing:
  screen-gutter: "20px"
  screen-gap: "18px"
  card-padding: "20px"
components:
  button-primary:
    backgroundColor: "{colors.blue-accent}"
    textColor: "{colors.white-surface}"
    rounded: "{rounded.large}"
    height: "50px"
  button-secondary:
    backgroundColor: "{colors.white-surface}"
    textColor: "{colors.soft-black}"
    rounded: "{rounded.large}"
    height: "50px"
  card:
    backgroundColor: "{colors.white-surface}"
    textColor: "{colors.soft-black}"
    rounded: "{rounded.large}"
    padding: "20px"
---

# TemuRamah mobile design system

## Overview

**Creative north star: Clear wayfinding.** A visitor should find an event, understand its accessibility, book a ticket, and show the right information at entry without sorting through decorative layers. The app uses familiar native navigation and controls. The visual character comes from clear labels, a restrained blue accent, comfortable spacing, and coordinated access information.

The primary scene is a visitor using a phone at home, in transit, or at an event entrance. Ivory lowers visual glare in ordinary light; white surfaces define interactive content. A separate navy communication view gives a message to staff the strongest possible focus. Dark mode has its own tested roles rather than a colour inversion.

## Colors

- **Ivory ground** `#FAF8F2`: page background.
- **White surface** `#FFFFFF`: cards, inputs, and tab bar.
- **Soft black** `#20262B`: primary text.
- **Slate** `#59636B`: supporting text.
- **Blue** `#0072B2`: primary actions, links, selected navigation, and focus.
- **Pale blue** `#EAF4FA`: selected filters and informational surfaces.
- **Cool border** `#D9E0E3`: card edges and separators.
- **Navy** `#12384C`: the full screen communication card.

Dark mode uses `#121E26` ground, `#1C2B34` surface, `#F4F7F8` text, `#B9C9D1` supporting text, `#40525D` borders, and `#81C9F1` accent. Its accent foreground is `#0B2638`. Errors and payment states keep semantic colours and explicit text labels.

Blue identifies actions and selection; it does not fill every card. The map uses patterns with labels, so colour is never the only way to understand an area. QR codes remain black on white.

## Typography

System sans serif text keeps controls familiar on Android and iPhone. Screen titles use a 30/37 bold role; section headings use 21/28 semibold; body text uses 15/23; supporting text uses 14/21. A small TEMURAMAH label above screen titles continues the established header treatment. Scale with the device text setting; allow long Indonesian labels to wrap.

## Layout

The common screen gutter is 20 dp, with an 18 dp vertical rhythm. Cards have 20 dp internal padding. Keep one primary action in view and place related details immediately around it. On home, search and the first event appear before secondary discovery sections. On event detail, date, place, access, and total cost lead toward booking. On My Tickets, status, quantity, and the QR action lead.

Use the existing three bottom destinations: Jelajah, Tiket saya, Profil. Respect device safe areas and both platforms' back navigation. Do not put floating help controls over booking, login, or ticket actions.

## Elevation & Depth

Surface and border contrast define most layers. Reserve a soft offset shadow for a genuinely floating control, such as the help button; do not add shadows to every card.

## Shapes

Cards, primary buttons, and input fields use 16 dp corners. Smaller status labels and map elements use 8–12 dp. Small filters may use pills. Avoid nested rounded boxes where spacing and a separator can group the content.

## Components

- **Header:** the TEMURAMAH label, a clear page title, and an optional one line description share one placement and hierarchy.
- **Primary button:** blue with the correct foreground for the current theme, at least 48 dp high; disabled states remain legible and explain blocking requirements nearby.
- **Secondary button:** surface with a full border and dark text.
- **Filter chip:** pale blue with blue text when selected, with a border or checkmark and accessibility state.
- **Event card:** contained image, readable date, title, location, price, and a short access summary. Image cropping must never hide event content.
- **Ticket card:** one order entry with quantity, labeled status, event details, and a clear QR action.
- **Communication card:** navy full screen background, large white message, high contrast controls; available without login or network.
- **Notice:** icon and text state, with error, warning, success, and information used only for their meaning.
- **Loading and empty states:** skeleton shapes match the content being loaded; empty states name the next action.

## Do's and Don'ts

### Do:

- **Do** show the full ticket cost before payment and preserve the sandbox label.
- **Do** pair accessibility icons and map patterns with words.
- **Do** test light and dark themes, large text, reduced motion, offline tickets, and long Indonesian copy.

### Don't:

- **Don't** use yellow as an action colour in the mobile app.
- **Don't** use a dark tab bar under an ivory page or give each route its own colour scheme.
- **Don't** imply live wayfinding on the static venue map.
