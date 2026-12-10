// The RSVP conversation. Pure logic: storage and senders are passed in,
// so it can be tested without WhatsApp.
import { EVENT, ROLES } from "./config.js";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const newCode = () =>
  Array.from({ length: 5 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Turn a WhatsApp webhook message into {text, id, audio}
export function normalize(m) {
  if (m.type === "text") return { text: m.text.body.trim(), id: null, audio: null };
  if (m.type === "interactive") {
    const r = m.interactive.button_reply || m.interactive.list_reply || {};
    return { text: r.title || "", id: r.id || null, audio: null };
  }
  if (m.type === "button") return { text: m.button.text || "", id: m.button.payload || null, audio: null };
  if (m.type === "audio" && m.audio?.id) return { text: "", id: null, audio: { id: m.audio.id, mime: m.audio.mime_type } };
  return { text: "", id: null, audio: null };
}

// Short hellos start the RSVP straight away; anything longer may be a question for the AI.
const CANT = /\b(CANT|CANNOT|CAN NOT|WONT|WILL NOT|NOT ABLE TO) (ATTEND|MAKE IT|COME|BE THERE)\b|\bNOT (COMING|ATTENDING)\b/;
const isGreeting = (t) => t.length < 12 && !t.includes("?");
const clip = (t) => (t.length > 90 ? t.slice(0, 87) + "..." : t);

function log(g, what) {
  g.history = g.history || [];
  g.history.push({ at: new Date().toISOString(), what });
}

const ROLE_ROWS = ROLES.map((r) => ({ id: "role_" + r.id, title: r.title }));
const OPTIN = [
  { id: "optin_yes", title: "Yes, keep me posted" },
  { id: "optin_no", title: "No, thank you" },
];
// Read at reply time: the venue and time change when the organisers announce them.
const eventBlock = () => `*${EVENT.name}*\n${EVENT.dateLong}\n${EVENT.details}`;

// Save the record and send the reply at the same time; resolves to the send result.
const both = (save, send) => Promise.all([save, send]).then((r) => r[1]);

// ai is optional ({ answer, transcribe } from lib/ai.js). Without it the bot only follows the buttons.
export async function handle({ waId, name, msg }, { store, wa, email, releasedEmail, baseUrl, ai }) {
  let { text, id, audio } = normalize(msg);
  let g = await store.getGuest(waId);

  // Voice notes become text, then follow the same path as a typed message.
  if (audio) {
    const file = ai && (await wa.media(audio.id));
    text = file ? await ai.transcribe(file.bytes, file.mime || audio.mime) : "";
    if (!text) return wa.text(waId, "Sorry, I couldn't make out that voice note. Could you type it instead?");
  }
  const T = text.toUpperCase();
  const KW = T.replace(/[^A-Z]/g, ""); // "Reset." in a voice note still counts
  const free = Boolean(ai && text && !id); // typed or spoken, not a button tap
  const first = (name || "there").split(" ")[0];

  const ticketUrl = (c) => `${baseUrl}/t/${c}`;
  const imageUrl = (c) => `${baseUrl}/api/ticket-image?c=${c}&v=${EVENT.version}`;
  const qrUrl = (c) => `${baseUrl}/api/qr?c=${c}`;

  const askConfirm = () =>
    wa.buttons(
      waId,
      `Hi ${first}, thank you for your interest in Afri-MasterClass.\n\n${eventBlock()}\n\nSeats are limited. Would you like to reserve a seat?`,
      [
        { id: "rsvp_yes", title: "Reserve my seat" },
        { id: "rsvp_no", title: "Not this time" },
      ]
    );

  const STEPS = {
    asked: { about: "asked whether they'd like to reserve a seat", options: [{ id: "rsvp_yes", title: "Reserve my seat" }, { id: "rsvp_no", title: "Not this time" }], prompt: askConfirm },
    role: { about: "asked which role best describes their work", options: ROLE_ROWS, prompt: () => askRole() },
    email: { about: "asked for an email address for a copy of the ticket, or to tap Skip", options: [{ id: "email_skip", title: "Skip" }], prompt: () => askEmail() },
    optin: { about: "asked whether to hear about future events", options: OPTIN, prompt: () => askOptin() },
    confirmed: { about: "their seat is confirmed", options: [{ id: "rem_no", title: "I can't attend (release my seat)" }] },
  };
  const askRole = (lead = "Wonderful. Which of these best describes your work?") => wa.list(waId, lead, "Select your role", ROLE_ROWS);
  const askEmail = (lead = "Would you like a copy of your ticket by email? Reply with your email address, or tap Skip.") =>
    wa.buttons(waId, lead, [{ id: "email_skip", title: "Skip" }]);
  const askOptin = (lead = "May we let you know about future Afri-MasterClass events? You can opt out at any time by replying STOP.") =>
    wa.buttons(waId, lead, OPTIN);

  // Ask the AI about a free-typed message, note it for the organisers, and send the answer.
  const reply = async (r) => {
    log(g, r.needsOrganiser ? `needs an answer: "${clip(text)}"` : `asked: "${clip(text)}"`);
    return both(store.saveGuest(g), wa.text(waId, r.reply));
  };

  // --- reset (for demos) ---
  if (KW === "RESET") {
    g = { waId, name, state: "new", history: g?.history || [] };
    log(g, "reset their RSVP");
    return both(store.saveGuest(g), wa.text(waId, "Your RSVP has been cleared. Send *RSVP* whenever you'd like to start again."));
  }

  // --- leave the mailing list (the opt-in question promises this) ---
  if (KW === "STOP" || KW === "UNSUBSCRIBE") {
    if (g?.optin || g?.lineupAlert) {
      if (g.optin) log(g, "left the mailing list");
      if (g.lineupAlert) log(g, "cancelled the line-up alert");
      g.optin = false;
      g.lineupAlert = false;
      await store.saveGuest(g);
    }
    return wa.text(waId, `Done. We won't send you news about future events.${g?.state === "confirmed" ? " Your seat is still reserved." : ""}`);
  }

  // --- line-up alert (from the "Get the line-up first" button on the event page) ---
  if (KW === "LINEUP" || KW === "LINEUPALERT") {
    g = g || { waId, name, state: "new", createdAt: new Date().toISOString() };
    const already = g.lineupAlert;
    if (!already) {
      g.lineupAlert = true;
      log(g, "asked for the line-up alert");
      await store.saveGuest(g);
    }
    await wa.text(waId, already
      ? `You're already on the list, ${first}. We'll message you here when the line-up is announced.`
      : `Thank you, ${first}. We'll message you here as soon as the line-up is announced. Reply STOP at any time to cancel.`);
    const step = STEPS[g.state];
    if (step?.prompt) return step.prompt();
    if (g.state !== "confirmed") return wa.text(waId, "Send *RSVP* whenever you'd like to reserve your seat.");
    return;
  }

  // --- start / restart ---
  if (!g || g.state === "new" || g.state === "declined" || g.state === "released") {
    const starting = !g || T.includes("RSVP") || g.state === "new";
    if (free && !T.includes("RSVP") && !isGreeting(text)) {
      const r = await ai.answer(text, {
        name: first,
        state: g?.state || "not started",
        step: starting ? "a message with a 'Reserve my seat' button will follow your reply" : "they can send RSVP to reserve",
      });
      if (r?.reply) {
        g = g || { waId, name, state: "new", createdAt: new Date().toISOString() };
        await reply(r);
        if (!starting) return;
        g = { ...g, name, state: "asked" };
        log(g, "started an RSVP");
        return both(store.saveGuest(g), askConfirm());
      }
    }
    if (starting) {
      g = { ...(g || {}), waId, name, state: "asked", createdAt: g?.createdAt || new Date().toISOString() };
      log(g, "started an RSVP");
      return both(store.saveGuest(g), askConfirm());
    }
    return wa.text(waId, `Hi ${first}. Send *RSVP* at any time to reserve a seat at ${EVENT.short}.`);
  }

  if (T.includes("RSVP") && g.state === "confirmed") {
    return wa.text(waId, `Your seat is already confirmed, ${first}.\n\nYour ticket: ${ticketUrl(g.code)}`);
  }

  // "Can't attend" typed or spoken releases the seat, with or without the AI.
  if (g.state === "confirmed" && !id && CANT.test(T.replace(/[’']/g, ""))) id = "rem_no";

  // A typed or spoken message mid-flow: pick the option it names, or answer it and ask again.
  const step = STEPS[g.state];
  const typedEmail = g.state === "email" && text.includes("@");
  if (free && !id && step && !typedEmail && !(g.state === "confirmed" && KW === "REMINDER")) {
    const r = await ai.answer(text, { name: first, state: g.state, step: step.about, options: step.options, ticketUrl: g.code && g.state === "confirmed" ? ticketUrl(g.code) : null });
    if (r?.choice) id = r.choice;
    else if (g.state === "email" && r?.email && EMAIL_RE.test(r.email)) text = r.email;
    else if (r?.reply) {
      await reply(r);
      return step.prompt?.();
    }
  }

  switch (g.state) {
    case "asked":
      if (id === "rsvp_yes") {
        g.state = "role";
        return both(store.saveGuest(g), askRole());
      }
      if (id === "rsvp_no") {
        g.state = "declined";
        log(g, "declined this edition");
        return both(store.saveGuest(g), wa.text(waId, "Understood. Send *RSVP* at any time if your plans change."));
      }
      return askConfirm();

    case "role": {
      const role = ROLES.find((r) => "role_" + r.id === id);
      if (!role) return askRole("Please select an option from the list.");
      g.role = role.title;
      g.state = "email";
      return both(store.saveGuest(g), askEmail());
    }

    case "email":
      if (id === "email_skip") g.email = null;
      else if (EMAIL_RE.test(text)) g.email = text.toLowerCase();
      else return askEmail("That doesn't appear to be a valid email address. Please try again, or tap Skip.");
      g.state = "optin";
      // Issue the code now so the ticket image can be drawn (and cached) while the guest
      // answers the last question. Check-in only accepts confirmed guests, so this is safe.
      g.code = g.code || newCode();
      await Promise.all([
        store.saveGuest(g),
        store.linkCode(g.code, waId),
        askOptin(),
      ]);
      await fetch(imageUrl(g.code)).catch(() => {});
      return;

    case "optin": {
      if (id !== "optin_yes" && id !== "optin_no") return askOptin("Please choose one of the options below.");
      g.optin = id === "optin_yes";
      g.code = g.code || newCode();
      g.state = "confirmed";
      g.confirmedAt = new Date().toISOString();
      g.checkedInAt = null;
      log(g, `confirmed · ${g.role}`);
      if (g.optin) log(g, "joined the mailing list");
      const [sentEmail] = await Promise.all([
        g.email ? email(g, ticketUrl(g.code), qrUrl(g.code)) : false,
        store.saveGuest(g),
        store.linkCode(g.code, waId),
        wa.image(waId, imageUrl(g.code), `Your ticket for ${EVENT.short}. Please present it at the door.`),
      ]);
      return wa.text(
        waId,
        `Your seat is confirmed, ${first}.\n\nView your ticket: ${ticketUrl(g.code)}${sentEmail ? `\nA copy has been sent to ${g.email}.` : ""}\n\nWe look forward to seeing you.\n\n_Demo: reply REMINDER to preview the event reminder, or RESET to start again._`
      );
    }

    case "confirmed":
      if (KW === "REMINDER") {
        return wa.buttons(
          waId,
          `A reminder that ${EVENT.short} takes place tomorrow.\n\n${EVENT.details}\n\nWill you still be joining us?`,
          [
            { id: "rem_yes", title: "I'll be there" },
            { id: "rem_map", title: "Event details" },
            { id: "rem_no", title: "I can't attend" },
          ]
        );
      }
      // Replies to the venue announcement (lib/announce.js)
      if (id === "upd_yes") {
        log(g, "confirmed after the venue announcement");
        await both(store.saveGuest(g), wa.image(waId, imageUrl(g.code), `Your updated ticket for ${EVENT.short}.`));
        return wa.text(waId, `Thank you, ${first}. See you on ${EVENT.dateLong}.\n\n${EVENT.details}${EVENT.mapsUrl ? `\nDirections: ${EVENT.mapsUrl}` : ""}\n\nYour ticket: ${ticketUrl(g.code)}`);
      }
      if (id === "upd_no") id = "rem_no";
      if (id === "rem_yes") return wa.text(waId, `Thank you, ${first}. Your ticket is ready here: ${ticketUrl(g.code)}`);
      if (id === "rem_map") return wa.text(waId, `${EVENT.dateLong}\n${EVENT.details}${EVENT.mapsUrl ? `\n${EVENT.mapsUrl}` : ""}`);
      if (id === "rem_no") {
        g.state = "released";
        log(g, "released their seat");
        await both(store.saveGuest(g), wa.text(waId, `Thank you for letting us know, ${first}. Your seat has been offered to the next guest on the waitlist. Send *RSVP* if your plans change.`));
        // Then the same news by email, if they shared an address
        if (g.email && releasedEmail) await releasedEmail(g).catch((e) => console.error("release email failed", e));
        return;
      }
      return wa.text(waId, `Your seat is confirmed. Your ticket: ${ticketUrl(g.code)}\n\nReply REMINDER to preview the event reminder, or RESET to start again.`);
  }
}
