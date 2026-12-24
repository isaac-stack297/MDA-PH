// Temporary content. Moves to Supabase once the admin dashboard exists.
export const site = {
  name: "Mwaghavul Community, Port Harcourt",
  short: "Mwaghavul PH",
};

export const nav = [
  ["/", "Home"],
  ["/about", "About"],
  ["/leadership", "Leadership"],
  ["/culture", "Culture"],
  ["/news", "News"],
  ["/gallery", "Gallery"],
  ["/contact", "Contact"],
] as const;

export const leaders = [
  { role: "Mishkaham, Port Harcourt", name: "Name to be confirmed" },
  { role: "Chairman", name: "Name to be confirmed" },
  { role: "Vice Chairman", name: "Name to be confirmed" },
  { role: "Secretary", name: "Name to be confirmed" },
  { role: "Treasurer", name: "Name to be confirmed" },
  { role: "Women Wing Leader", name: "Name to be confirmed" },
  { role: "Youth Leader", name: "Name to be confirmed" },
];

export type Post = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: "Announcement" | "Meeting" | "Culture" | "Welfare" | "Statement";
  summary: string;
  body: string[];
  bodyHtml?: string; // from the CMS; already cleaned before it is shown
  coverUrl?: string;
  coverAlt?: string;
  sample?: boolean; // true = placeholder post, shown with a "sample" notice
};

// Newest first. Only leadership-approved posts belong here (later this comes from Supabase).
export const posts: Post[] = [
  {
    slug: "website-in-progress",
    title: "Our community website is being built",
    date: "2026-12-09",
    category: "Announcement",
    summary: "A home online for Mwaghavul sons and daughters in Port Harcourt.",
    body: [
      "This site will carry community news, events and announcements.",
      "Sample post: replace it once leadership approves the first statement.",
    ],
    sample: true,
  },
];

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

// ---- Home page content. Anything marked TBC is a placeholder awaiting the community. ----
export const TBC = "To be confirmed";

export const announcement: { text: string; href: string; label: string } | null = {
  text: "Next general meeting: date and venue to be confirmed.",
  href: "/contact",
  label: "Details",
};

// message stays null until the Mishkaham supplies or approves the words.
export const welcome: { by: string; message: string | null } = {
  by: "The Mishkaham, Port Harcourt",
  message: null,
};

export const pillars = [
  { title: "Community", text: "A welcoming network for Mwaghavul families, students and workers in Port Harcourt." },
  { title: "Culture", text: "Language, festivals and stories passed on to the next generation." },
  { title: "Welfare", text: "Mutual support in good times and hard times." },
];

export const events: { title: string; date: string | null; venue: string; note?: string }[] = [
  { title: "General community meeting", date: null, venue: TBC, note: "The date will be announced here once confirmed." },
];

// Only add words after a fluent speaker has checked spelling and meaning.
export const phrase: { mwaghavul: string; english: string } | null = null;

// Paste the WhatsApp group invite link here when available.
export const whatsapp = "";

// Home page community structure diagram.
export const communityStructure = {
  eyebrow: "One community",
  heading: "Our community structure",
  intro: "MDA Rivers brings the community together through two wings: the Women Wing and the Men Wing.",
  centre: "MDA RIVERS",
  wings: ["Women Wing", "Men Wing"],
} as const;

// Still used by the About page (/about#mda); kept unchanged until confirmed.
export const network = [
  { name: "Port Harcourt", here: true },
  { name: "Mangu (HQ)", here: false },
  { name: "Men Wing", here: false },
  { name: "United States", here: false },
  { name: "Women Wing", here: false },
  { name: "Youth", here: false },
];

export const findUs = { venue: TBC, time: TBC, phone: TBC, email: TBC };

export function calendarLink(title: string, isoDate: string, venue: string) {
  const d = new Date(isoDate + "T00:00:00Z");
  const next = new Date(d.getTime() + 86400000);
  const f = (x: Date) => x.toISOString().slice(0, 10).replace(/-/g, "");
  const q = new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${f(d)}/${f(next)}`, location: venue });
  return `https://calendar.google.com/calendar/render?${q}`;
}

// ---- About page ----
// Set to true once community elders have reviewed the history text. Hides the "awaiting review" notice.
export const aboutReviewed = false;

// ---- Leadership page ----
// Set to true once the Mishkaham has confirmed the officer list. Hides the "awaiting confirmation" notice.
export const leadershipReviewed = false;

// Roles are a starting list only. Replace with the offices in the community's own constitution.
// Add a real name (and later a photo) in place of null.
export const officers: { role: string; name: string | null }[] = [
  { role: "Chairman", name: null },
  { role: "Vice Chairman", name: null },
  { role: "Secretary", name: null },
  { role: "Assistant Secretary", name: null },
  { role: "Financial Secretary", name: null },
  { role: "Treasurer", name: null },
  { role: "Public Relations Officer", name: null },
  { role: "Welfare Officer", name: null },
];

export const wings: { title: string; role: string; name: string | null; text: string }[] = [
  { title: "Women Wing", role: "Women Wing Leader", name: null, text: "What the Women Wing does in Port Harcourt will be described here once its leader supplies it." },
  { title: "Youth Wing", role: "Youth Leader", name: null, text: "What the Youth Wing does in Port Harcourt will be described here once its leader supplies it." },
];

// ---- Culture page ----
// Set to true once a fluent speaker and elders have reviewed the Culture page. Hides the "awaiting review" notice.
export const cultureReviewed = false;

// Add entries only after a fluent speaker has checked spelling, tone marks and meaning.
// `checkedBy` is shown beside the word, e.g. "Checked by Mr. A. B." or "Checked by community elders".
export const phrases: { mwaghavul: string; english: string; checkedBy: string }[] = [];

// ---- Contact page ----
// Fill these in when the community confirms them. Empty = not yet available.
// whatsappNumber: digits only, with country code and no "+", e.g. "2348012345678".
export const channels = {
  email: "",
  whatsappNumber: "",
  mapLink: "", // a Google Maps link to the meeting venue
};
