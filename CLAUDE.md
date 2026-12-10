# Project rules

Read this at the start of every task.

## Design and copy

- Cut taglines, helper text and secondary labels. If a screen needs them to make sense, fix the layout.
- Make the best decision that will elevate all three: the user experience (UX), developer experience (DX), and agent experience (AX), always, without breaking anything.
- Mobile first and calm. Design at 360 to 430 px wide first. Check 320 to 1440 px with no sideways scroll. Use one main action per screen, modest type and gentle motion. Nothing should feel loud or in your face.
- Respect `prefers-reduced-motion`. The page must read fine with no JavaScript and no motion.
- No emojis in the UI or the copy.

## MBN RSVP demo (`mbn-live/`)

This is a concept demo for Music Business Academy's Music Business Network event. Guests RSVP on WhatsApp, get a ticket by WhatsApp and email, and staff scan it at the door.

The rest of the repo root (`App.tsx`, `components/`, `pages/`, `mbn-rsvp/`) is a separate, older app. Leave it alone unless asked.

### Map

- `public/`: static pages with no build step.
  - `index.html` is the landing page, with its CSS and JS inline.
  - `door.html` is the door scanner and `dashboard.html` is the organiser dashboard. Both use `styles.css`.
  - `assets/` holds fonts, photos, logos and the video.
- `api/`: Vercel functions. `webhook` handles WhatsApp. The others are `going`, `stats`, `checkin`, `ticket`, `ticket-image` and `qr`.
- `lib/`:
  - `config.js` holds the event details and reads the env vars.
  - `flow.js` is the WhatsApp conversation.
  - `send.js` sends messages, `store.js` uses Vercel Blob for storage, and `ticketImage.js` draws the ticket.
- `video/rsvp-flow/`: HyperFrames source for `public/assets/video/rsvp-flow.mp4`. Its README has the render steps.
- `design/`: the poster and preview renders. This folder isn't served.

### Landing page hooks (`public/index.html`)

- `<html>` gets `.mo` when JS runs and motion is allowed. Put motion styles under `.mo`.
- `[data-rv]` fades up once. `[data-io]` gets `.in` when it scrolls into view.
- `[data-scroll]` gets two variables: `--e`, which goes 0 to 1 as the element enters, and `--x`, which goes 0 to 1 as it leaves. Always give a fallback, for example `var(--e,1)`.
- `[data-marquee="<speed>"]` is a marquee that reacts to scroll speed.
- `SEG` (the video step times) must match the scene times in `video/rsvp-flow/index.html`.

### Event details live in three places

Change them together:

1. `lib/config.js` `EVENT`. This feeds WhatsApp, the tickets and the dashboard.
2. `public/index.html`: the title and meta tags, the hero, the ticket, the end section, the dock and `ics()`.
3. The `video/rsvp-flow` scenes. Re-render the video after changing them.

### Deploy and check

- Vercel project `mbn-rsvp-demo`: root directory `mbn-live`, output directory `public`, framework none.
- Env vars live in Vercel, never in the repo: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN`, `RESEND_API_KEY`, `DOOR_PIN`.
- Before shipping, serve `public/` locally. Mock `/api/going` and `/api/stats`. Take screenshots at 320, 390, 768, 1024 and 1440 px, with motion on and off. Confirm there's no sideways scroll and no console errors.

### Never

- Don't remove `noindex` or the disclaimer: "concept demo, not affiliated with or endorsed by Music Business Academy or its partners".
- Don't present the date (28 Jan 2027) as confirmed. It's a placeholder.
- Don't invent speakers, quotes or numbers. The line-up stays "coming soon" until real names are given.
- Don't credit or mention any third-party events company.
- Don't commit secrets or tokens.
