# TemuRamah user app: UI/UX improvement list

Based on the review of the screenshots shared on 27 December 2026 (Jelajah, Tiket saya, Profil, event detail, checkout, Midtrans payment, QR ticket, communication cards, Staff Reply and venue map).

**Priority key:** P1 = fix before testing with deaf, non-verbal and wheelchair users. P2 = next. P3 = polish.
Item IDs are for tracking only. PRD references point to the user app PRD v0.4 unless stated.

## Top 10 to do first

- [ ] **A1** Open a pinned identity card in one tap from "Butuh bantuan?"
- [ ] **A2** Rebuild the Staff Reply flow so staff see what the visitor asked
- [ ] **A3** Write quick messages as full sentences, with distinct icons
- [ ] **B1** Make map patterns clearly different, and high contrast the default
- [ ] **B2** Add a Registrasi area to the map (and enforce it in the organizer app)
- [ ] **H1** Fix the "(tabs)" back title on every pushed screen
- [ ] **D1** Handle ended events (hide or label them, and explain the disabled button)
- [ ] **F1** Fix the used-ticket screen (conflicting messages, English label)
- [ ] **E1** Return automatically from the Midtrans page and show the backend-confirmed status
- [ ] **C1** Show events above the fold on Jelajah

## A. Communication cards (the core feature)

- [ ] **A1 [P1]** One-tap access: "Butuh bantuan?" opens the user's pinned identity card full-screen. The pinned card comes from the Profile choice (for example, "Saya tidak dapat berbicara"). The list of messages is one step further. *(CC-06, hypothesis H1: 5 seconds or less)*
- [ ] **A2 [P1]** Staff Reply flow in two steps. Step 1 (visitor): "Serahkan ponsel kepada petugas" with a "Petugas siap" button. Step 2 (staff): show the visitor's message at the top, then "Ketik jawaban untuk pengunjung." *(CC-03, H3)*
- [ ] **A3 [P1]** Quick messages as full polite sentences, for example "Permisi, di mana toilet aksesibel?" The list label matches what shows full-screen. Replace noun-phrase labels like "Toilet aksesibel" and "Tanyakan harga."
- [ ] **A4 [P1]** Give each quick message a distinct pictogram (seat, raised hand, price tag, pen). Today most share one chat-bubble icon.
- [ ] **A5 [P1]** Reply result screen: show the reply full-screen in very large text, with "Balas lagi" and "Selesai." *(not yet seen, please check it exists)*
- [ ] **A6 [P1]** Buttons that look disabled ("Tampilkan layar besar," "Tampilkan balasan") need a clear enabled state in bright yellow. If disabled, say why ("Ketik pesan dulu").
- [ ] **A7 [P2]** Preset staff replies: Ya, Tidak, "Ikuti saya," "Tunggu sebentar," "Di sebelah kiri."
- [ ] **A8 [P2]** On the large card, make "Balasan petugas" the primary button and "Bacakan pesan" secondary.
- [ ] **A9 [P2]** Turn off autocorrect and spellcheck on the staff reply field (the English keyboard rewrites Indonesian words).
- [ ] **A10 [P2]** More messages, grouped as Identitas, Bertanya and Meminta bantuan: "Saya butuh juru bahasa isyarat," "Di mana pintu keluar?," "Di mana area tenang?," "Tolong panggil pendamping saya," Ya, Tidak, "Terima kasih."
- [ ] **A11 [P2]** Shorten the intro copy on the cards list ("Sampaikan dengan nyaman," "Tidak perlu berbicara untuk didengar") so messages come first.
- [ ] **A12 [P2]** Keep the screen awake and raise brightness on the large card. Test Indonesian text-to-speech on several devices and show a notice if no voice is installed. *(CC-04, CC-05)*
- [ ] **A13 [P2]** Floating "Butuh bantuan?" button on every tab (today only Jelajah). Add bottom padding so it never covers content. Remove the "Buka kartu komunikasi" button from the bottom of Profil.
- [ ] **A14 [P3]** Give the cards list area a background under the status bar so content does not overlap the clock when scrolled.
- [ ] **A15 [P3]** Recently used messages for quick reuse. Saved custom messages stay deferred per the PRD.

## B. Venue map

- [ ] **B1 [P1]** Patterns that can really be told apart (hatching, stripes, dots, solid) with strong contrast. Today areas 1 and 2 are plain white and the dots on 3 and 4 are very faint. High contrast should be the default, and the toggle must show whether it is on or off. *(MP-05)*
- [ ] **B2 [P1]** A "Registrasi" area is missing. The ticket tells visitors to show the QR there, but the map has only Tenant, Tenant, Pameran Kerajinan and Pintu Masuk. Add or rename it, and enforce it in the organizer app (OMP-03 in the organizer PRD).
- [ ] **B3 [P1]** Put the area icon and short label on the map itself, not only numbers with names in the list below.
- [ ] **B4 [P2]** In the list, show badges ("Aksesibel," "Tenang") and opening hours on each row. Make sure tapping an area shows the panel with name, hours and facilities. *(MP-03, not yet seen)*
- [ ] **B5 [P2]** Add padding around the map. Areas 1 and 2 touch the canvas edge, and area 3 starts at the left edge.
- [ ] **B6 [P2]** Rename duplicate area names ("Tenant" twice). Fix wrong icons (a music note on "Pameran Kerajinan").
- [ ] **B7 [P3]** Use a dark map canvas, or dim it. The bright white block glares in the dark app.
- [ ] **B8 [P3]** Add a short legend for icons and patterns.
- [ ] **B9 [P3]** Fold the duplicated "static map" notice into one caption instead of a banner on both the event page and the map.

## C. Jelajah (explore)

- [ ] **C1 [P1]** Show events above the fold. Collapse search, city, date and access filters into one "Filter" button with a count badge, with active filters shown as removable chips. Shrink or remove the hero text.
- [ ] **C2 [P1]** Replace the typed `YYYY-MM-DD` date field with a date picker and quick options ("Akhir pekan," "Bulan ini").
- [ ] **C3 [P1]** Use the same wording in filters and cards ("Isyarat / teks" versus "Juru bahasa isyarat" and "Teks / takarir").
- [ ] **C4 [P2]** Personalize with the saved access needs: preselect filters and show "Cocok untuk Anda" or "3 dari 4 kebutuhan terpenuhi" on each card. *(hypothesis H2)*
- [ ] **C5 [P2]** Remove the banner "Temukan acara yang sudah diterbitkan oleh penyelenggara."
- [ ] **C6 [P2]** Restyle the event card: one consistent dark style, add time and venue, drop the generic "Acara" tag, raise feature text to 14 to 16 pt with checked contrast.
- [ ] **C7 [P2]** Empty, loading, error and offline states: "Tidak ada acara yang cocok" with a clear-filters button, loading placeholders, and "Anda sedang offline, menampilkan data tersimpan."
- [ ] **C8 [P3]** Event cover image.

## D. Event detail

- [ ] **D1 [P1]** Ended events: hide them from the list or label "Selesai." On the detail page, replace the dim, unexplained "Pesan tiket" with "Acara telah berakhir."
- [ ] **D2 [P2]** Sticky bottom bar with the price and "Pesan tiket" (today the button is far below facilities, location and schedule).
- [ ] **D3 [P2]** Facility states: add "Atas permintaan" with a button that opens booking with that need pre-checked, and "Tidak tersedia" with an X icon. Add a summary such as "5 dari 6 fasilitas tersedia." The interpreter row currently says "Tersedia · Harap konfirmasi...", which is confusing.
- [ ] **D4 [P2]** Getting there: a "Petunjuk arah" link to the phone's maps app, plus arrival accessibility info (drop-off, parking).
- [ ] **D5 [P2]** Schedule: add "Ingatkan saya" per session and a live or finished state. *(SC-04)*
- [ ] **D6 [P3]** "Tambahkan ke kalender."
- [ ] **D7 [P3]** Show "Mode uji coba Midtrans" as a small badge, not a body banner.

## E. Checkout and payment

- [ ] **E1 [P1]** Detect the Snap finish, unfinish and error redirect URLs in the WebView, close it automatically, show "Memeriksa pembayaran…" and then the status confirmed by the backend. *(CK-03)*
- [ ] **E2 [P1]** Show a clear pending state: the ticket shows "Menunggu pembayaran" with the deadline and what to do next. *(not yet seen)*
- [ ] **E3 [P2]** Midtrans page language and branding: change the merchant name ("Restorant POS" is the sandbox default) and check the language setting in the Midtrans dashboard. I haven't verified where the language setting applies for a WebView.
- [ ] **E4 [P2]** Show the consent checkbox only when a need is checked. Add a sticky total and "Lanjut ke pembayaran" bar.
- [ ] **E5 [P2]** Turn "Batalkan pemesanan" into a text link with a confirmation, so it is not tapped by mistake.
- [ ] **E6 [P2]** Shorten the three-line instruction banner above the payment page to one line.
- [ ] **E7 [P2]** Confirm the quantity selector and the per-ticket needs form (top of checkout) work as intended. *(not yet seen)*

## F. Tiket saya and QR ticket

- [ ] **F1 [P1]** Used-ticket screen: one clear message ("Tiket sudah digunakan pada 08.31 WIB") next to the badge. Hide the QR instruction when there is no QR. Use "Sudah digunakan" instead of "Already Used," and a proper icon instead of the info icon.
- [ ] **F2 [P1]** On the ticket list, hide or replace "Buka tiket" for used and ended tickets. *(TK-07)*
- [ ] **F3 [P2]** Split the list into "Akan datang" and "Riwayat." Replace the poetic heading ("Perjalanan dimulai di sini") with a functional one.
- [ ] **F4 [P2]** QR screen: raise brightness and keep the screen awake. When offline, show "Terakhir diperbarui…" next to the status badge, and move the check-in time next to the badge.
- [ ] **F5 [P2]** Merge the last-updated banner and the "Perbarui status tiket" button. Add pull-to-refresh.
- [ ] **F6 [P2]** Show the request status ("Diterima," "Dikonfirmasi," "Tidak dapat dipenuhi") with an icon and badge, not plain bold text.
- [ ] **F7 [P3]** Badge on the "Tiket saya" tab when a status or schedule change arrives.

## G. Profil

- [ ] **G1 [P1]** Show whether changes are saved (auto-save message or a save button).
- [ ] **G2 [P2]** Remove the duplicated "only fills the next booking" message.
- [ ] **G3 [P2]** One-line helper under each option. "Komunikasi melalui teks" (staff write to me) and "Teks / takarir" (captions at the event) sound alike, and "Pendamping" is vague.
- [ ] **G4 [P2]** Fix the footer, which says "Android" on an iPhone.
- [ ] **G5 [P2]** Add display settings (text size, high contrast, color-blind-safe palette), notification settings, privacy information and account deletion.
- [ ] **G6 [P3]** Add a name and a pinned identity card setting (links to A1).

## H. Global and accessibility

- [ ] **H1 [P1]** Back title shows "(tabs)" on pushed screens. Use "Kembali" or the previous screen's title.
- [ ] **H2 [P1]** One language: translate "Already Used," the English Snap page text and the area names ("Tenant"). Give organizers a content guide, since "stage" and "guest star" came from organizer text. Update the PRD wording ("Already Used" becomes "Sudah digunakan").
- [ ] **H3 [P2]** Reserve olive banners for real warnings. About seven appear across the screenshots and they look like alerts. Use distinct icons for info, success, warning and error.
- [ ] **H4 [P2]** Screen-reader labels: chips announce a role and a selected state. Each event card reads as one sentence ("Festival Prikitiw, 23 Desember, Jakarta, Rp50.000, akses kursi roda, ...").
- [ ] **H5 [P2]** Support system text size (Dynamic Type) everywhere. Raise small grey text to at least 14 pt and check contrast. *(NF-01)*
- [ ] **H6 [P2]** First-run onboarding: choose access needs, how the communication card works, and why notifications are needed.
- [ ] **H7 [P3]** Keep the Expo dev menu button out of screenshots and demos. It is not part of the app.

## I. PRD updates to make

- [ ] **I1** Add booking for ended events (blocked with a message) to the user PRD.
- [ ] **I2** Add the "Atas permintaan" facility state to both PRDs (needs an organizer app field).
- [ ] **I3** Update CC-06 to a pinned default card, and CC-03 to the two-step Staff Reply with the visitor's message shown and preset replies.
- [ ] **I4** Tighten MP-05 so patterns are testable (for example, distinguishable in a grayscale screenshot at arm's length).
- [ ] **I5** Add "Cocok untuk Anda" matching, ticket sections (Akan datang, Riwayat), onboarding and the sticky booking bar.
- [ ] **I6** Earlier gaps still open: sold-out and capacity handling, session cancellation, and a note to the visitor for "Tidak dapat dipenuhi."

## J. Screens still to review

- [ ] Reply result screen (A5)
- [ ] Selected map area panel (B4)
- [ ] Pending-payment ticket (E2)
- [ ] Quantity selector and per-ticket needs form (E7)
- [ ] Schedule-change banner
- [ ] Empty, error and offline states (C7)
- [ ] Notifications
- [ ] The organizer web app
