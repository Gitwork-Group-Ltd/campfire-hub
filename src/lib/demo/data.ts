/**
 * Demo data for the hub. Everything here is INVENTED so Hub can be shown to
 * Campfire without touching a real client. Brand names, people and figures are
 * made up (CLAUDE.md rule 6: never a real client's name or numbers). The devs
 * swap these for real sources (Scoro, CreatorLab) when each section is wired up.
 *
 * Kept as plain data + small helpers so every section page can render the same
 * made-up world and the demo feels like one coherent product.
 */

export type Tone = "ok" | "warn" | "bad" | "neutral" | "accent";

export type Brand = {
  id: string;
  name: string;
  lead: string;
};

export const BRANDS: Brand[] = [
  { id: "lumen", name: "Lumen Beauty", lead: "Priya Nair" },
  { id: "harbour", name: "Harbour & Hale", lead: "Tom Fisher" },
  { id: "vera", name: "Vera Wilde", lead: "Priya Nair" },
  { id: "fieldday", name: "Field Day", lead: "Marco Silva" },
  { id: "norr", name: "Nórr", lead: "Tom Fisher" },
  { id: "ode", name: "Ode Studio", lead: "Jess Okoro" },
];

export function brandName(id: string): string {
  return BRANDS.find((b) => b.id === id)?.name ?? id;
}

export type Deliverable = {
  id: string;
  title: string;
  brand: string;
  owner: string;
  channel: string;
  stage: string;
  due: string;
  status: { label: string; tone: Tone };
};

export const DELIVERABLES: Deliverable[] = [
  { id: "d1", title: "Winter campaign hero film", brand: "lumen", owner: "Jess Okoro", channel: "YouTube", stage: "Edit", due: "Thu 18 Dec", status: { label: "Overdue", tone: "bad" } },
  { id: "d2", title: "Gifting reel — 3x cutdowns", brand: "harbour", owner: "Marco Silva", channel: "Instagram", stage: "Review", due: "Fri 19 Dec", status: { label: "In review", tone: "warn" } },
  { id: "d3", title: "Creator unboxing — round 2", brand: "vera", owner: "Priya Nair", channel: "TikTok", stage: "Shoot", due: "Mon 22 Dec", status: { label: "On track", tone: "ok" } },
  { id: "d4", title: "Always-on static pack", brand: "fieldday", owner: "Tom Fisher", channel: "Instagram", stage: "Design", due: "Tue 23 Dec", status: { label: "On track", tone: "ok" } },
  { id: "d5", title: "New year teaser", brand: "norr", owner: "Jess Okoro", channel: "TikTok", stage: "Concept", due: "Wed 07 Jan", status: { label: "Blocked", tone: "bad" } },
  { id: "d6", title: "Founder interview — long form", brand: "ode", owner: "Marco Silva", channel: "YouTube", stage: "Edit", due: "Thu 08 Jan", status: { label: "Due soon", tone: "warn" } },
  { id: "d7", title: "Monthly performance deck", brand: "lumen", owner: "Priya Nair", channel: "Reporting", stage: "Draft", due: "Fri 15 Jan", status: { label: "On track", tone: "ok" } },
  { id: "d8", title: "Paid social — A/B thumbnails", brand: "harbour", owner: "Tom Fisher", channel: "Instagram", stage: "Live", due: "Delivered", status: { label: "Delivered", tone: "accent" } },
];

export type Campaign = {
  name: string;
  brand: string;
  window: string;
  status: { label: string; tone: Tone };
  deliverables: string;
  pacing: number;
};

export const CAMPAIGNS: Campaign[] = [
  { name: "Winter Glow", brand: "lumen", window: "Nov – Jan", status: { label: "Live", tone: "ok" }, deliverables: "9 / 14", pacing: 64 },
  { name: "Gifting Edit", brand: "harbour", window: "Dec", status: { label: "Live", tone: "ok" }, deliverables: "6 / 8", pacing: 75 },
  { name: "Bold Lip Drop", brand: "vera", window: "Dec – Feb", status: { label: "In build", tone: "warn" }, deliverables: "2 / 11", pacing: 18 },
  { name: "Outdoors Season", brand: "fieldday", window: "Jan – Mar", status: { label: "Planned", tone: "neutral" }, deliverables: "0 / 10", pacing: 0 },
  { name: "Quiet Luxury", brand: "norr", window: "Dec – Jan", status: { label: "Live", tone: "ok" }, deliverables: "5 / 9", pacing: 56 },
  { name: "Studio Sessions", brand: "ode", window: "Ongoing", status: { label: "Live", tone: "ok" }, deliverables: "12 / 16", pacing: 75 },
];

export type Post = {
  // Day of the month in the calendar's month (December 2026).
  day: number;
  time: string;
  brand: string;
  platform: string;
  caption: string;
  status: { label: string; tone: Tone };
};

// The calendar month the Organic social page renders.
export const CALENDAR_YEAR = 2026;
export const CALENDAR_MONTH = 11; // zero-based: December

export const POSTS: Post[] = [
  { day: 1, time: "09:00", brand: "lumen", platform: "Instagram", caption: "Advent countdown — day one", status: { label: "Published", tone: "accent" } },
  { day: 2, time: "17:00", brand: "harbour", platform: "TikTok", caption: "Gift guide teaser", status: { label: "Published", tone: "accent" } },
  { day: 4, time: "12:30", brand: "vera", platform: "Instagram", caption: "The bold lip, 6 ways", status: { label: "Published", tone: "accent" } },
  { day: 8, time: "08:00", brand: "ode", platform: "YouTube", caption: "Studio Sessions — ep. 03", status: { label: "Published", tone: "accent" } },
  { day: 10, time: "18:00", brand: "norr", platform: "TikTok", caption: "Quiet luxury at home", status: { label: "Published", tone: "accent" } },
  { day: 15, time: "11:00", brand: "fieldday", platform: "Instagram", caption: "Trail-tested: winter kit", status: { label: "Published", tone: "accent" } },
  { day: 17, time: "17:00", brand: "lumen", platform: "Instagram", caption: "Behind the glow — shoot diary", status: { label: "Scheduled", tone: "neutral" } },
  { day: 17, time: "19:30", brand: "harbour", platform: "TikTok", caption: "Last-minute gifts under £30", status: { label: "Scheduled", tone: "neutral" } },
  { day: 18, time: "12:30", brand: "vera", platform: "Instagram", caption: "Party edit — swatch reel", status: { label: "Needs approval", tone: "warn" } },
  { day: 19, time: "09:00", brand: "norr", platform: "TikTok", caption: "Hosting, the slow way", status: { label: "Draft", tone: "neutral" } },
  { day: 22, time: "11:00", brand: "ode", platform: "YouTube", caption: "Studio Sessions — ep. 04", status: { label: "Approved", tone: "ok" } },
  { day: 23, time: "08:00", brand: "fieldday", platform: "Instagram", caption: "The January kit, pre-order", status: { label: "Needs approval", tone: "warn" } },
  { day: 29, time: "10:00", brand: "lumen", platform: "TikTok", caption: "New year, new routine", status: { label: "Draft", tone: "neutral" } },
  { day: 31, time: "16:00", brand: "harbour", platform: "Instagram", caption: "Year in gifting — recap", status: { label: "Scheduled", tone: "neutral" } },
];

export type Report = {
  period: string;
  brand: string;
  reach: string;
  engagement: string;
  delta: string;
  deltaTone: Tone;
  status: { label: string; tone: Tone };
};

export const REPORTS: Report[] = [
  { period: "December 2026", brand: "All brands", reach: "—", engagement: "—", delta: "due 15 Jan", deltaTone: "neutral", status: { label: "In progress", tone: "warn" } },
  { period: "November 2026", brand: "All brands", reach: "4.8M", engagement: "312k", delta: "+12%", deltaTone: "ok", status: { label: "Published", tone: "accent" } },
  { period: "November 2026", brand: "Lumen Beauty", reach: "1.6M", engagement: "118k", delta: "+21%", deltaTone: "ok", status: { label: "Published", tone: "accent" } },
  { period: "November 2026", brand: "Harbour & Hale", reach: "740k", engagement: "52k", delta: "-4%", deltaTone: "bad", status: { label: "Published", tone: "accent" } },
  { period: "October 2026", brand: "All brands", reach: "4.3M", engagement: "279k", delta: "+6%", deltaTone: "ok", status: { label: "Published", tone: "accent" } },
];

export type ScopeRow = {
  brand: string;
  sold: number;
  delivered: number;
};

export const SCOPE: ScopeRow[] = [
  { brand: "lumen", sold: 12, delivered: 7.5 },
  { brand: "harbour", sold: 8, delivered: 6 },
  { brand: "vera", sold: 9.1, delivered: 2.5 },
  { brand: "fieldday", sold: 5, delivered: 4.4 },
  { brand: "norr", sold: 6, delivered: 3.2 },
  { brand: "ode", sold: 4, delivered: 4 },
];

export type TeamMember = {
  name: string;
  role: string;
  sold: number;
  delivered: number;
  confirmed: boolean;
};

export const TEAM: TeamMember[] = [
  { name: "Priya Nair", role: "Account director", sold: 9, delivered: 6.1, confirmed: true },
  { name: "Tom Fisher", role: "Account manager", sold: 10, delivered: 6.4, confirmed: true },
  { name: "Jess Okoro", role: "Creative lead", sold: 8, delivered: 5.2, confirmed: false },
  { name: "Marco Silva", role: "Senior editor", sold: 11, delivered: 7.0, confirmed: true },
  { name: "Aisha Bello", role: "Social strategist", sold: 6, delivered: 3.4, confirmed: false },
];

export type Contact = {
  name: string;
  brand: string;
  role: string;
  access: { label: string; tone: Tone };
  last: string;
};

export const PEOPLE: Contact[] = [
  { name: "Elena Marsh", brand: "lumen", role: "Brand director", access: { label: "Approver", tone: "accent" }, last: "2h ago" },
  { name: "Daniel Opoku", brand: "harbour", role: "Head of social", access: { label: "Approver", tone: "accent" }, last: "Yesterday" },
  { name: "Sofia Renn", brand: "vera", role: "Marketing lead", access: { label: "Viewer", tone: "neutral" }, last: "3d ago" },
  { name: "Henry Clarke", brand: "fieldday", role: "Founder", access: { label: "Approver", tone: "accent" }, last: "1w ago" },
  { name: "Mia Lindqvist", brand: "norr", role: "Creative manager", access: { label: "Viewer", tone: "neutral" }, last: "4h ago" },
];

export type Invoice = {
  number: string;
  brand: string;
  period: string;
  amount: string;
  due: string;
  status: { label: string; tone: Tone };
};

export const INVOICES: Invoice[] = [
  { number: "CF-2041", brand: "lumen", period: "December retainer", amount: "£18,000", due: "Due 31 Dec", status: { label: "Sent", tone: "warn" } },
  { number: "CF-2038", brand: "harbour", period: "December retainer", amount: "£9,500", due: "Paid 08 Dec", status: { label: "Paid", tone: "ok" } },
  { number: "CF-2037", brand: "vera", period: "Campaign — Bold Lip Drop", amount: "£12,250", due: "Due 02 Jan", status: { label: "Sent", tone: "warn" } },
  { number: "CF-2031", brand: "norr", period: "November retainer", amount: "£7,000", due: "Paid 28 Nov", status: { label: "Paid", tone: "ok" } },
  { number: "CF-2029", brand: "ode", period: "November retainer", amount: "£6,000", due: "Overdue 12 days", status: { label: "Overdue", tone: "bad" } },
];

export type Approval = {
  item: string;
  brand: string;
  type: string;
  submitted: string;
  waitingOn: string;
  status: { label: string; tone: Tone };
};

export type Tool = {
  name: string;
  category: string;
  signIn: string;
  scope: string;
  status: { label: string; tone: Tone };
  /** When set, the tool name links out to it (opens in a new tab). */
  url?: string;
};

export const TOOLS: Tool[] = [
  { name: "Spark", category: "Reporting", signIn: "Google SSO", scope: "Campfire + clients", status: { label: "Live", tone: "ok" }, url: "https://staging-campfire-dashboard.vercel.app/" },
  { name: "CreatorLab", category: "Reporting", signIn: "Google SSO", scope: "Campfire + clients", status: { label: "Live", tone: "ok" } },
  { name: "Later", category: "Creative", signIn: "Shared login", scope: "All clients", status: { label: "Live", tone: "ok" } },
  { name: "Frame.io", category: "Creative", signIn: "Ask your account manager", scope: "Per account", status: { label: "Live", tone: "ok" } },
  { name: "Slack Connect", category: "Comms", signIn: "Invite only", scope: "Per account", status: { label: "Live", tone: "ok" } },
  { name: "Google Drive", category: "Creative", signIn: "Google SSO", scope: "Campfire + clients", status: { label: "Live", tone: "ok" } },
  { name: "Xero", category: "Finance", signIn: "Google SSO", scope: "Campfire only", status: { label: "Live", tone: "ok" } },
  { name: "Brandwatch", category: "Reporting", signIn: "Ask your account manager", scope: "Campfire only", status: { label: "Coming soon", tone: "warn" } },
];

export type Integration = {
  name: string;
  kind: string;
  scope: string;
  status: { label: string; tone: Tone };
  detail: string;
};

export const INTEGRATIONS: Integration[] = [
  { name: "CreatorLab API", kind: "Performance data", scope: "Workspace", status: { label: "Connected", tone: "ok" }, detail: "Server-side. Last sync 12 min ago." },
  { name: "Slack", kind: "Comms", scope: "Workspace", status: { label: "Connected", tone: "ok" }, detail: "Posts approval alerts to #campfire." },
  { name: "Google Drive", kind: "Files", scope: "Workspace", status: { label: "Connected", tone: "ok" }, detail: "Shared drive per account." },
  { name: "Meta Ads — Lumen Beauty", kind: "Ad platform", scope: "Account", status: { label: "Needs reconnect", tone: "warn" }, detail: "Token expires in 2 days." },
  { name: "Xero", kind: "Accounting", scope: "Workspace", status: { label: "Not connected", tone: "neutral" }, detail: "For invoices and spend." },
  { name: "TikTok Ads — Vera Wilde", kind: "Ad platform", scope: "Account", status: { label: "Failing", tone: "bad" }, detail: "Last sync failed 3h ago." },
];

export type ApiKey = {
  label: string;
  prefix: string;
  owner: string;
  lastUsed: string;
  status: { label: string; tone: Tone };
};

export const API_KEYS: ApiKey[] = [
  { label: "Scoro sync", prefix: "cfh_live_9f2…", owner: "Priya Nair", lastUsed: "2 min ago", status: { label: "Active", tone: "ok" } },
  { label: "Reporting export", prefix: "cfh_live_4ab…", owner: "Automation", lastUsed: "Yesterday", status: { label: "Active", tone: "ok" } },
  { label: "Old Zapier hook", prefix: "cfh_live_71c…", owner: "Tom Fisher", lastUsed: "41 days ago", status: { label: "Revoked", tone: "bad" } },
];

export type FeatureToggle = {
  id: string;
  name: string;
  detail: string;
  on: boolean;
};

export const FEATURES: FeatureToggle[] = [
  { id: "performance", name: "Performance", detail: "CreatorLab figures on the account.", on: true },
  { id: "tools", name: "Tools", detail: "The tools repository per account.", on: true },
  { id: "invoices", name: "Invoices", detail: "Client-visible invoices and spend.", on: false },
  { id: "integrations", name: "Integrations", detail: "Per-account service connections.", on: true },
];

export const APPROVALS: Approval[] = [
  { item: "Bold lip, 6 ways — carousel", brand: "vera", type: "Organic post", submitted: "2h ago", waitingOn: "Sofia Renn", status: { label: "Waiting", tone: "warn" } },
  { item: "January kit — trail reel", brand: "fieldday", type: "Organic post", submitted: "5h ago", waitingOn: "Henry Clarke", status: { label: "Waiting", tone: "warn" } },
  { item: "Winter Glow — hero film v3", brand: "lumen", type: "Campaign asset", submitted: "Yesterday", waitingOn: "Elena Marsh", status: { label: "Changes requested", tone: "bad" } },
  { item: "Gifting Edit — cutdowns", brand: "harbour", type: "Campaign asset", submitted: "Yesterday", waitingOn: "Daniel Opoku", status: { label: "Approved", tone: "ok" } },
  { item: "Studio Sessions ep.04", brand: "ode", type: "Organic post", submitted: "2d ago", waitingOn: "—", status: { label: "Approved", tone: "ok" } },
];
