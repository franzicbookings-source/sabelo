// Event details for the demo. Change these to match the real edition.
// Venue and time are not announced yet: fill in venue, venueShort, details and mapsUrl when they are.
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
  capacity: 250, // demo seat count, not an announced figure
};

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
