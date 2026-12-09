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

export async function handle({ waId, name, msg }, { store, wa, email, baseUrl }) {
  const { text, id } = normalize(msg);
  const T = text.toUpperCase();
  let g = await store.getGuest(waId);
  const first = (name || "there").split(" ")[0];

  const ticketUrl = (c) => `${baseUrl}/t/${c}`;
  const qrUrl = (c) => `${baseUrl}/api/qr?c=${c}`;

  const askConfirm = () =>
    wa.buttons(
      waId,
      `Hi ${first} 👋 Welcome to the *Music Business Network*.\n\n📍 ${EVENT.short} · ${EVENT.venueShort}\n🗓 ${EVENT.dateLong} · arrive ${EVENT.arrive}, starts ${EVENT.starts}\n🎟 Free entry · limited seats\n\nShall I save you a seat?`,
      [
        { id: "rsvp_yes", title: "✅ Yes, I'm coming" },
        { id: "rsvp_no", title: "Not this time" },
      ]
    );

  // --- reset (for demos) ---
  if (T === "RESET") {
    g = { waId, name, state: "new", history: g?.history || [] };
    log(g, "reset their RSVP");
    await store.saveGuest(g);
    return wa.text(waId, "🔄 Your RSVP has been reset. Send *RSVP* to start again.");
  }

  // --- start / restart ---
  if (!g || g.state === "new" || g.state === "declined" || g.state === "released") {
    if (!g || T.includes("RSVP") || g.state === "new") {
      g = { ...(g || {}), waId, name, state: "asked", createdAt: g?.createdAt || new Date().toISOString() };
      log(g, "started an RSVP on WhatsApp");
      await store.saveGuest(g);
      return askConfirm();
    }
    return wa.text(waId, `Hi ${first}! Send *RSVP* any time to save a seat at ${EVENT.short}.`);
  }

  if (T.includes("RSVP") && g.state === "confirmed") {
    await wa.text(waId, `You're already in, ${first} ✅ Here's your ticket again: ${ticketUrl(g.code)}`);
    return;
  }

  switch (g.state) {
    case "asked":
      if (id === "rsvp_yes") {
        g.state = "role";
        await store.saveGuest(g);
        return wa.list(
          waId,
          "Great! One quick tap so we can connect you with the right people. What do you do in music?",
          "Choose your role",
          ROLES.map((r) => ({ id: "role_" + r.id, title: r.title }))
        );
      }
      if (id === "rsvp_no") {
        g.state = "declined";
        log(g, "said not this time");
        await store.saveGuest(g);
        return wa.text(waId, "No problem! Send *RSVP* any time if you change your mind. 🎶");
      }
      return askConfirm();

    case "role": {
      const role = ROLES.find((r) => "role_" + r.id === id);
      if (!role)
        return wa.list(waId, "Please pick one from the list 👇", "Choose your role", ROLES.map((r) => ({ id: "role_" + r.id, title: r.title })));
      g.role = role.title;
      g.state = "email";
      await store.saveGuest(g);
      return wa.buttons(waId, "Want a copy of your ticket by email too? Just *type your email address*, or tap Skip.", [
        { id: "email_skip", title: "Skip" },
      ]);
    }

    case "email":
      if (id === "email_skip") g.email = null;
      else if (EMAIL_RE.test(text)) g.email = text.toLowerCase();
      else
        return wa.buttons(waId, "Hmm, that doesn't look like an email address. Try again, or tap Skip.", [
          { id: "email_skip", title: "Skip" },
        ]);
      g.state = "optin";
      await store.saveGuest(g);
      return wa.buttons(waId, "Last one: can we let you know about future MBN events and opportunities? You can reply STOP any time.", [
        { id: "optin_yes", title: "👍 Keep me posted" },
        { id: "optin_no", title: "No thanks" },
      ]);

    case "optin": {
      if (id !== "optin_yes" && id !== "optin_no")
        return wa.buttons(waId, "Please tap one of the buttons 👇", [
          { id: "optin_yes", title: "👍 Keep me posted" },
          { id: "optin_no", title: "No thanks" },
        ]);
      g.optin = id === "optin_yes";
      g.code = g.code || newCode();
      g.state = "confirmed";
      g.confirmedAt = new Date().toISOString();
      g.checkedInAt = null;
      log(g, `RSVP'd · ${g.role}`);
      await store.saveGuest(g);
      await store.linkCode(g.code, waId);
      await wa.image(
        waId,
        qrUrl(g.code),
        `🎟 ${EVENT.short}\n${name} · ${g.role}\n${EVENT.dateLong} · ${EVENT.venueShort}\nTicket ${g.code} · show this QR code at the door`
      );
      let sentEmail = false;
      if (g.email) sentEmail = await email(g, ticketUrl(g.code), qrUrl(g.code));
      return wa.text(
        waId,
        `You're in, ${first}! 🎉\n\nYour ticket: ${ticketUrl(g.code)}${sentEmail ? `\n📧 Also sent to ${g.email}` : ""}\n\n_Demo tip: reply *REMINDER* to see the day-before reminder, or *RESET* to start over._`
      );
    }

    case "confirmed":
      if (T === "REMINDER") {
        return wa.buttons(
          waId,
          `⏰ Reminder: *${EVENT.short} is tomorrow!*\n\n📍 ${EVENT.venue}\n🕕 Arrive ${EVENT.arrive} · starts ${EVENT.starts}\n\nStill coming?`,
          [
            { id: "rem_yes", title: "👍 See you there" },
            { id: "rem_map", title: "📍 Directions" },
            { id: "rem_no", title: "❌ Can't make it" },
          ]
        );
      }
      if (id === "rem_yes") return wa.text(waId, `Amazing, see you there! 🎶 Your ticket: ${ticketUrl(g.code)}`);
      if (id === "rem_map") return wa.text(waId, `📍 ${EVENT.venue}\n${EVENT.mapsUrl}`);
      if (id === "rem_no") {
        g.state = "released";
        log(g, "released their seat");
        await store.saveGuest(g);
        return wa.text(waId, `Thanks for letting us know, ${first} 🙏 Your seat has gone to the next person on the waitlist. Send *RSVP* if your plans change.`);
      }
      return wa.text(waId, `You're all set ✅ Your ticket: ${ticketUrl(g.code)}\n\nReply *REMINDER* to preview the reminder, or *RESET* to start over.`);
  }
}
