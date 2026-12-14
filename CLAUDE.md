# Project rules

Read this at the start of every task.

## Design and copy

- Cut taglines, helper text and secondary labels. If a screen needs them to make sense, fix the layout.
- Make the best decision that will elevate all three: the user experience (UX), developer experience (DX), and agent experience (AX), always, without breaking anything.
- Mobile first and calm. Design at 360 to 430 px wide first. Check 320 to 1440 px with no sideways scroll. Use one main action per screen, modest type and gentle motion. Nothing should feel loud or in your face.
- Respect `prefers-reduced-motion`. The page must read fine with no JavaScript and no motion.
- No emojis in the UI or the copy.

## Afri-MasterClass RSVP demo (`mbn-live/`)

This is a concept demo for Afri-MasterClass 2027 (31 March 2027, venue and time to be confirmed). Guests RSVP on WhatsApp, get a ticket by WhatsApp and email, and staff scan it at the door. The folder keeps its old name; it began as a demo for Music Business Network, which is in the git history.

The rest of the repo root (`App.tsx`, `components/`, `pages/`, `mbn-rsvp/`) is a separate, older app. Leave it alone unless asked.

### Map

- `public/`: static pages with no build step.
  - `index.html` is the landing page, with its CSS and JS inline.
  - `door.html` is the door scanner and uses `styles.css`.
  - `dashboard.html` is the organiser dashboard, self-contained in the landing page's look. Tabs: guests, mailing list (opted-in guests with full contact details, CSV export via `/api/stats?csv=mailing`), questions, activity, Updates (announce the venue and time, or the line-up) and Ask. Ask is a preview: it answers common questions from the guest data, with no AI.
  - `matches.html` is a static preview of networking matches (example guests only).
  - `assets/` holds fonts, the Afri-MasterClass logos (`logos/am-red.png` for light backgrounds, `logos/am-light.png` for dark), event photos, partner logos (`partners/`, white backgrounds removed) and the share image.
- `api/`: Vercel functions. `webhook` handles WhatsApp; `/api/webhook?pin=PIN&wipe=1` clears every RSVP for a fresh demo and `&remove=ID` removes one guest; the dashboard guest list has a Remove guest link on each row and a Clear all guests button (downloads the CSV first). The others are `going`, `stats`, `announce` (PIN protected, used by the Updates tab), `checkin`, `ticket`, `ticket-image`, `qr`, `ai-check` and `wa-setup` (number status, webhook subscription, registration and the announcement templates, PIN protected).
- `lib/`:
  - `config.js` holds the event details and reads the env vars.
  - `flow.js` is the WhatsApp conversation.
  - `send.js` sends messages, `store.js` uses Vercel Blob for storage (guests, ticket codes and the announced venue), and `ticketImage.js` draws the ticket.
  - `announce.js` messages guests when the venue and time are announced, and line-up subscribers when the line-up is out.
  - `ai.js` answers free-typed questions and transcribes voice notes.
- `video/rsvp-flow/`: HyperFrames source of the how-it-works video (the WhatsApp chat, ticket, reminder and door scan). See its README. A copy for sharing is `video/afri-masterclass-rsvp.mp4`. Keep its wording in step with `lib/flow.js`.
- `design/`: the poster and preview renders. This folder isn't served.

### Landing page look and motion (`public/index.html`)

- Layout follows a Luma-style event page: cover photo (`assets/am-hero.jpg`, their stage), then title, date and venue, then one reserve card with the seat map. Then about (one short paragraph, then the founder line: Zamani Ndimande, Founder, with an initials mark until a photo is supplied), how it works (the WhatsApp video in a phone, with four steps that follow it), "What 2027 covers" (four theme cards, each with one line) with the line-up alert and Instagram (instagram.com/afrimasterclass), past editions, partners, FAQ and a closing reserve button. The venue, time and FAQ answer update from `/api/going` once a venue is announced.
- Brand: red `#f01a3e`, mint `#d4f0dd`, ink `#1a1014`.
- One typeface, Host Grotesk, in sentence case. No heavy condensed or all-caps display type, and no uppercase letter-spaced buttons.
- Keep it smooth: no JS tied to the scroll position and no per-frame scroll loops. Motion is limited to:
  - `.up`, which fades up once on load;
  - `[data-rv]`, which fades up once when it scrolls into view;
  - `[data-io]`, which only gets `.in` when it scrolls into view (the theme cards);
  - the CSS photo loop in "Past editions" (Afri-MasterClass photos in `assets/photos/am-*.jpg`).
  - the hero entrance (photo settles, title lines rise) and the seat map filling once with the count;
  - the how-it-works video (`assets/video/rsvp-flow.mp4`, WhatsApp only, 20 s, silent), which plays muted while on screen. The four steps beside it follow the video and jump to their part. Without JS or with reduced motion it keeps its controls and doesn't autoplay.
- `<html>` gets `.mo` only when JS runs and motion is allowed, so put motion styles under `.mo`.

### Guest data and consent

- Full phone numbers and emails show in the dashboard only for guests who opted in. Others are masked. The CSV exports are PIN protected.
- Replying STOP takes a guest off the mailing list, as the opt-in question promises.
- "Get the line-up first" on the event page opens WhatsApp with LINEUP. The bot saves a line-up alert (`lineupAlert`) and STOP cancels it.
- "I can't attend" (button, typed or spoken) releases the seat, sends a WhatsApp message, then an email if the guest shared one.

### WhatsApp AI (`lib/ai.js`)

- Free text the buttons don't cover goes to the AI: Gemini 2.5 Flash on the gateway's free credit for now. With paid credit, set the Vercel env var `AI_MODEL=anthropic/claude-opus-5.5` and redeploy. The AI answers from the facts in `ai.js` in the guest's language, or picks the option the guest named (role, email, yes or no). Then the bot repeats the current step.
- Voice notes are transcribed (ElevenLabs Scribe), then handled like typed text.
- Both run through Vercel AI Gateway with the deployment's OIDC token, so there is no AI key. Setting `ANTHROPIC_API_KEY` switches answers to Anthropic directly.
- Questions show in the dashboard activity. The ones the AI can't answer read "needs an answer".
- If the AI fails, the bot falls back to the buttons. `flow.js` takes `ai` as an optional dependency, so tests can mock it.
- Check it live with `/api/ai-check?pin=PIN&q=...`. Add `&model=creator/name` to try a model, or `&stt=1` to test the voice model.
- Keep the `FACTS` in `ai.js` in step with the event details and the FAQ. Never add speaker names there.

### Announcing the venue, time and line-up

- Before the venue is known, guests reserve as normal. Tickets, the bot and the page say "Venue to be confirmed".
- In the dashboard's Updates tab the organisers enter the venue, start time and an optional map link and send. That saves it in Blob (`event/`), which overrides `config.js` everywhere (`loadEvent()`), and messages every confirmed guest with "I'll be there" (sends the updated ticket) and "I can't make it" (releases the seat).
- The line-up form messages everyone who replied LINEUP. STOP takes them off.
- WhatsApp only lets a business message someone who hasn't written in 24 hours with a Meta-approved template. Submit them once with `/api/wa-setup?pin=PIN&action=templates` and check their status with `/api/wa-setup?pin=PIN`. Until they are approved, the same words go as a normal message, which only reaches guests who wrote in the last 24 hours.
- "Back to to be confirmed" in the Updates tab resets the venue for a fresh demo. It sends nothing.

### Event details live in two places

Change them together:

1. `lib/config.js` `EVENT`, plus the facts in `lib/ai.js`. The venue and time are not edited here: they come from the Updates tab. These feed WhatsApp, the tickets and the dashboard.
2. `public/index.html`: the title and meta tags, the event section, the end section, the dock and `ics()`.

### Deploy and check

- Vercel project `mbn-rsvp-demo`: root directory `mbn-live`, output directory `public`, framework none.
- Env vars live in Vercel, never in the repo: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN`, `RESEND_API_KEY`, `DOOR_PIN`, `WHATSAPP_WABA_ID`. The WhatsApp number is +27 64 320 4303 and its token is a permanent system-user token.
- Before shipping, serve `public/` locally. Mock `/api/going` and `/api/stats`. Take screenshots at 320, 390, 768, 1024 and 1440 px, with motion on and off. Confirm there's no sideways scroll and no console errors.

### Never

- Don't remove `noindex` or the disclaimer: "concept demo, not affiliated with or endorsed by Afri-MasterClass or its partners".
- Don't invent a venue or time. Both stay "to be confirmed" until announced. The 250 seat count is a demo figure, not an announced one.
- Don't invent speakers, quotes or numbers. The line-up stays "coming soon" until real names are given.
- Don't credit or mention any third-party events company.
- Don't commit secrets or tokens.
