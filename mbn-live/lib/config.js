// Event details for the demo. Change these to match the real next edition.
export const EVENT = {
  code: "MBN30",
  name: "Music Business Network 30th Edition",
  short: "MBN 30th Edition",
  dateLong: "Thu 28 Jan 2027",
  dateShort: "28 JAN",
  arrive: "6pm",
  starts: "7pm",
  venue: "Artistry JHB, Fredman Drive, Sandown, Sandton",
  venueShort: "Artistry, Sandton",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Artistry+JHB+Sandton",
  capacity: 250,
};

export const ROLES = [
  { id: "artist", title: "Artist" },
  { id: "manager", title: "Manager" },
  { id: "producer", title: "Producer / Songwriter" },
  { id: "student", title: "Student" },
  { id: "label", title: "Label / Brand" },
  { id: "other", title: "Other" },
];

export const env = {
  token: () => process.env.WHATSAPP_TOKEN,
  phoneId: () => process.env.WHATSAPP_PHONE_NUMBER_ID,
  verify: () => process.env.WHATSAPP_VERIFY_TOKEN,
  resend: () => process.env.RESEND_API_KEY,
  pin: () => process.env.DOOR_PIN || "2027",
};
