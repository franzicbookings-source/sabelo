// Event details for the demo. Venue and time are not announced yet: the organisers set them
// from the dashboard (Updates tab), which saves them in Blob and messages every guest.
// applyEvent() lays those saved details over these defaults.
export const EVENT = {
  code: "AM27",
  name: "Afri-MasterClass 2027",
  short: "Afri-MasterClass 2027",
  dateLong: "Wednesday 31 March 2027",
  dateShort: "31 MAR",
  venue: "Venue to be confirmed",
  venueShort: "Venue to be confirmed",
  details: "Venue and time to be confirmed",
  mapsUrl: "",
  time: "",
  announced: false,
  version: 0, // changes with each announcement, so cached ticket images refresh
  capacity: 250, // demo seat count, not an announced figure
};
const DEFAULTS = { ...EVENT };

// Lay an announcement ({ venue, time, mapsUrl, at }) over the defaults. null resets.
export function applyEvent(u) {
  Object.assign(EVENT, DEFAULTS);
  if (u?.venue) {
    Object.assign(EVENT, {
      venue: u.venue,
      venueShort: u.venue,
      time: u.time || "",
      mapsUrl: u.mapsUrl || "",
      details: u.time ? `${u.venue} · ${u.time}` : u.venue,
      announced: true,
      version: u.at || 0,
    });
  }
  return EVENT;
}

export const ROLES = [
  { id: "creative", title: "Creative / Artist" },
  { id: "business", title: "Business owner" },
  { id: "brand", title: "Corporate / Brand" },
  { id: "tech", title: "Tech / AI" },
  { id: "student", title: "Student" },
  { id: "other", title: "Other" },
];

export const env = {
  token: () => process.env.WHATSAPP_TOKEN,
  phoneId: () => process.env.WHATSAPP_PHONE_NUMBER_ID,
  verify: () => process.env.WHATSAPP_VERIFY_TOKEN,
  resend: () => process.env.RESEND_API_KEY,
  pin: () => process.env.DOOR_PIN || "2027",
};
