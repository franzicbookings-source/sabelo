// The RSVP conversation. Pure logic: storage and senders are passed in,
// so it can be tested without WhatsApp.
import { EVENT, ROLES } from "./config.js";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const newCode = () =>
  Array.from({ length: 5 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Turn a WhatsApp webhook message into {text, id}
export function normalize(m) {
  if (m.type === "text") return { text: m.text.body.trim(), id: null };
  if (m.type === "interactive") {
    const r = m.interactive.button_reply || m.interactive.list_reply || {};
    return { text: r.title || "", id: r.id || null };
  }
  if (m.type === "button") return { text: m.button.text || "", id: m.button.payload || null };
  return { text: "", id: null };
}

function log(g, what) {
  g.history = g.history || [];
  g.history.push({ at: new Date().toISOString(), what });
}

const ROLE_ROWS = ROLES.map((r) => ({ id: "role_" + r.id, title: r.title }));
const OPTIN = [
  { id: "optin_yes", title: "Yes, keep me posted" },
  { id: "optin_no", title: "No, thank you" },
];
const EVENT_BLOCK = `*${EVENT.name}*\n${EVENT.dateLong.replace("Thu", "Thursday")}\n${EVENT.venueShort}\nDoors 18:00 · Programme 19:00`;

// Save the record and send the reply at the same time; resolves to the send result.
const both = (save, send) => Promise.all([save, send]).then((r) => r[1]);

export async function handle({ waId, name, msg }, { store, wa, email, baseUrl }) {
  const { text, id } = normalize(msg);
  const T = text.toUpperCase();
  let g = await store.getGuest(waId);
  const first = (name || "there").split(" ")[0];

  const ticketUrl = (c) => `${baseUrl}/t/${c}`;
  const imageUrl = (c) => `${baseUrl}/api/ticket-image?c=${c}`;
  const qrUrl = (c) => `${baseUrl}/api/qr?c=${c}`;

  const askConfirm = () =>
    wa.buttons(
      waId,
      `Hi ${first}, thank you for your interest in the Music Business Network.\n\n${EVENT_BLOCK}\n\nEntry is free and seats are limited. Would you like to reserve a seat?`,
      [
        { id: "rsvp_yes", title: "Reserve my seat" },
        { id: "rsvp_no", title: "Not this time" },
      ]
    );

  // --- reset (for demos) ---
  if (T === "RESET") {
    g = { waId, name, state: "new", history: g?.history || [] };
    log(g, "reset their RSVP");
    return both(store.saveGuest(g), wa.text(waId, "Your RSVP has been cleared. Send *RSVP* whenever you'd like to start again."));
  }

  // --- start / restart ---
  if (!g || g.state === "new" || g.state === "declined" || g.state === "released") {
    if (!g || T.includes("RSVP") || g.state === "new") {
      g = { ...(g || {}), waId, name, state: "asked", createdAt: g?.createdAt || new Date().toISOString() };
      log(g, "started an RSVP");
      return both(store.saveGuest(g), askConfirm());
    }
    return wa.text(waId, `Hi ${first}. Send *RSVP* at any time to reserve a seat at the ${EVENT.short}.`);
  }

  if (T.includes("RSVP") && g.state === "confirmed") {
    return wa.text(waId, `Your seat is already confirmed, ${first}.\n\nYour ticket: ${ticketUrl(g.code)}`);
  }

  switch (g.state) {
    case "asked":
      if (id === "rsvp_yes") {
        g.state = "role";
        return both(store.saveGuest(g), wa.list(waId, "Wonderful. Which of these best describes your work in music?", "Select your role", ROLE_ROWS));
      }
      if (id === "rsvp_no") {
        g.state = "declined";
        log(g, "declined this edition");
        return both(store.saveGuest(g), wa.text(waId, "Understood. Send *RSVP* at any time if your plans change."));
      }
      return askConfirm();

    case "role": {
      const role = ROLES.find((r) => "role_" + r.id === id);
      if (!role) return wa.list(waId, "Please select an option from the list.", "Select your role", ROLE_ROWS);
      g.role = role.title;
      g.state = "email";
      return both(store.saveGuest(g), wa.buttons(waId, "Would you like a copy of your ticket by email? Reply with your email address, or tap Skip.", [
        { id: "email_skip", title: "Skip" },
      ]));
    }

    case "email":
      if (id === "email_skip") g.email = null;
      else if (EMAIL_RE.test(text)) g.email = text.toLowerCase();
      else
        return wa.buttons(waId, "That doesn't appear to be a valid email address. Please try again, or tap Skip.", [
          { id: "email_skip", title: "Skip" },
        ]);
      g.state = "optin";
      // Issue the code now so the ticket image can be drawn (and cached) while the guest
      // answers the last question. Check-in only accepts confirmed guests, so this is safe.
      g.code = g.code || newCode();
      await Promise.all([
        store.saveGuest(g),
        store.linkCode(g.code, waId),
        wa.buttons(waId, "May we let you know about future Music Business Network events? You can opt out at any time by replying STOP.", OPTIN),
      ]);
      await fetch(imageUrl(g.code)).catch(() => {});
      return;

    case "optin": {
      if (id !== "optin_yes" && id !== "optin_no") return wa.buttons(waId, "Please choose one of the options below.", OPTIN);
      g.optin = id === "optin_yes";
      g.code = g.code || newCode();
      g.state = "confirmed";
      g.confirmedAt = new Date().toISOString();
      g.checkedInAt = null;
      log(g, `confirmed · ${g.role}`);
      const [sentEmail] = await Promise.all([
        g.email ? email(g, ticketUrl(g.code), qrUrl(g.code)) : false,
        store.saveGuest(g),
        store.linkCode(g.code, waId),
        wa.image(waId, imageUrl(g.code), `Your ticket for the ${EVENT.short}. Please present it at the door.`),
      ]);
      return wa.text(
        waId,
        `Your seat is confirmed, ${first}.\n\nView your ticket: ${ticketUrl(g.code)}${sentEmail ? `\nA copy has been sent to ${g.email}.` : ""}\n\nWe look forward to seeing you.\n\n_Demo: reply REMINDER to preview the event reminder, or RESET to start again._`
      );
    }

    case "confirmed":
      if (T === "REMINDER") {
        return wa.buttons(
          waId,
          `A reminder that the ${EVENT.short} takes place tomorrow.\n\n${EVENT.venue}\nDoors 18:00 · Programme 19:00\n\nWill you still be joining us?`,
          [
            { id: "rem_yes", title: "I'll be there" },
            { id: "rem_map", title: "Get directions" },
            { id: "rem_no", title: "I can't attend" },
          ]
        );
      }
      if (id === "rem_yes") return wa.text(waId, `Thank you, ${first}. Your ticket is ready here: ${ticketUrl(g.code)}`);
      if (id === "rem_map") return wa.text(waId, `${EVENT.venue}\n${EVENT.mapsUrl}`);
      if (id === "rem_no") {
        g.state = "released";
        log(g, "released their seat");
        return both(store.saveGuest(g), wa.text(waId, `Thank you for letting us know, ${first}. Your seat has been offered to the next guest on the waitlist. Send *RSVP* if your plans change.`));
      }
      return wa.text(waId, `Your seat is confirmed. Your ticket: ${ticketUrl(g.code)}\n\nReply REMINDER to preview the event reminder, or RESET to start again.`);
  }
}
