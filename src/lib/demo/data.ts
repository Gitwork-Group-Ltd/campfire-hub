/**
 * Demo data for the hub. Everything here is INVENTED so Hub can be shown to
 * Campfire without touching a real client. People and figures are made up
 * (CLAUDE.md rule 6: never a real client's numbers). Wella Professionals is one
 * brand in Campfire's portfolio; its product and campaign names echo the real
 * brand so the demo feels authentic, but every metric, contact and invoice here
 * is fictional. The devs swap these for real sources (Scoro, CreatorLab) when
 * each section is wired up.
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
  { id: "wella", name: "Wella Professionals", lead: "Priya Nair" },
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
  { id: "d1", title: "Ultimate Repair — creator reels (×4)", brand: "wella", owner: "Jess Okoro", channel: "Instagram", stage: "Edit", due: "Thu 18 Dec", status: { label: "In review", tone: "warn" } },
  { id: "d2", title: "F1 Academy takeover — hero film", brand: "wella", owner: "Marco Silva", channel: "YouTube", stage: "Edit", due: "Fri 19 Dec", status: { label: "Due soon", tone: "warn" } },
  { id: "d3", title: "Ultimate Color glaze — salon tutorial", brand: "wella", owner: "Aisha Bello", channel: "TikTok", stage: "Shoot", due: "Mon 22 Dec", status: { label: "On track", tone: "ok" } },
  { id: "d4", title: "SS27 backstage — social cutdowns", brand: "wella", owner: "Jess Okoro", channel: "Instagram", stage: "Design", due: "Tue 23 Dec", status: { label: "On track", tone: "ok" } },
  { id: "d5", title: "Gifting reel — 3× cutdowns", brand: "harbour", owner: "Marco Silva", channel: "Instagram", stage: "Review", due: "Fri 19 Dec", status: { label: "In review", tone: "warn" } },
  { id: "d6", title: "Creator unboxing — round 2", brand: "vera", owner: "Priya Nair", channel: "TikTok", stage: "Shoot", due: "Mon 22 Dec", status: { label: "On track", tone: "ok" } },
  { id: "d7", title: "New year teaser", brand: "norr", owner: "Jess Okoro", channel: "TikTok", stage: "Concept", due: "Wed 07 Jan", status: { label: "Blocked", tone: "bad" } },
  { id: "d8", title: "Wella — monthly performance deck", brand: "wella", owner: "Priya Nair", channel: "Reporting", stage: "Draft", due: "Fri 15 Jan", status: { label: "On track", tone: "ok" } },
  { id: "d9", title: "Always-on static pack", brand: "fieldday", owner: "Tom Fisher", channel: "Instagram", stage: "Live", due: "Delivered", status: { label: "Delivered", tone: "accent" } },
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
  { name: "Make It Strong", brand: "wella", window: "Nov – Jan", status: { label: "Live", tone: "ok" }, deliverables: "11 / 16", pacing: 69 },
  { name: "Ultimate Color — 10 Weeks", brand: "wella", window: "Dec – Feb", status: { label: "Live", tone: "ok" }, deliverables: "5 / 12", pacing: 42 },
  { name: "F1 Academy Takeover", brand: "wella", window: "Dec", status: { label: "In build", tone: "warn" }, deliverables: "2 / 9", pacing: 22 },
  { name: "Gifting Edit", brand: "harbour", window: "Dec", status: { label: "Live", tone: "ok" }, deliverables: "6 / 8", pacing: 75 },
  { name: "Bold Lip Drop", brand: "vera", window: "Dec – Feb", status: { label: "In build", tone: "warn" }, deliverables: "2 / 11", pacing: 18 },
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
  { day: 1, time: "09:00", brand: "wella", platform: "Instagram", caption: "Ultimate Repair — the 90-second rescue", status: { label: "Published", tone: "accent" } },
  { day: 2, time: "17:00", brand: "harbour", platform: "TikTok", caption: "Gift guide teaser", status: { label: "Published", tone: "accent" } },
  { day: 4, time: "12:30", brand: "wella", platform: "TikTok", caption: "Glossy blonde with Ultimate Color", status: { label: "Published", tone: "accent" } },
  { day: 8, time: "08:00", brand: "ode", platform: "YouTube", caption: "Studio Sessions — ep. 03", status: { label: "Published", tone: "accent" } },
  { day: 9, time: "18:00", brand: "wella", platform: "Instagram", caption: "Stylist takeover: party-season hair", status: { label: "Published", tone: "accent" } },
  { day: 15, time: "11:00", brand: "wella", platform: "Instagram", caption: "F1 Academy — behind the helmet", status: { label: "Published", tone: "accent" } },
  { day: 17, time: "17:00", brand: "wella", platform: "Instagram", caption: "SS27 backstage — the undone wave", status: { label: "Scheduled", tone: "neutral" } },
  { day: 17, time: "19:30", brand: "harbour", platform: "TikTok", caption: "Last-minute gifts under £30", status: { label: "Scheduled", tone: "neutral" } },
  { day: 18, time: "12:30", brand: "vera", platform: "Instagram", caption: "Party edit — swatch reel", status: { label: "Needs approval", tone: "warn" } },
  { day: 19, time: "09:00", brand: "wella", platform: "TikTok", caption: "Ask for Wella: find your shade", status: { label: "Needs approval", tone: "warn" } },
  { day: 22, time: "11:00", brand: "wella", platform: "Instagram", caption: "Ultimate Color glaze — before & after", status: { label: "Approved", tone: "ok" } },
  { day: 23, time: "08:00", brand: "fieldday", platform: "Instagram", caption: "The January kit, pre-order", status: { label: "Needs approval", tone: "warn" } },
  { day: 29, time: "10:00", brand: "wella", platform: "TikTok", caption: "New year, new hair — the reset routine", status: { label: "Draft", tone: "neutral" } },
  { day: 31, time: "16:00", brand: "wella", platform: "Instagram", caption: "Make it you — 2026 in hair", status: { label: "Scheduled", tone: "neutral" } },
];

// Community management: issues the CMs spot in the comments and inbox that the
// client should see or decide on. All invented, never a real brand or person.
export type CommunityFlag = {
  title: string;
  brand: string;
  channel: string;
  category: string;
  raised: string;
  owner: string;
  status: { label: string; tone: Tone };
};

export const COMMUNITY_FLAGS: CommunityFlag[] = [
  { title: "Allergic-reaction claim on the Bold Lip reel — escalated", brand: "vera", channel: "Instagram", category: "Complaint", raised: "Thu 17 Dec", owner: "Priya Nair", status: { label: "Awaiting client", tone: "bad" } },
  { title: "Rise in colour-damage comments under Ultimate Repair", brand: "wella", channel: "Instagram", category: "Sentiment", raised: "Wed 16 Dec", owner: "Jess Okoro", status: { label: "Awaiting client", tone: "warn" } },
  { title: "Repeated “where do I buy this?” on F1 posts", brand: "wella", channel: "TikTok", category: "Opportunity", raised: "Tue 15 Dec", owner: "Marco Silva", status: { label: "Open", tone: "neutral" } },
  { title: "Fans asking for Studio Sessions merch", brand: "ode", channel: "YouTube", category: "Opportunity", raised: "Tue 15 Dec", owner: "Marco Silva", status: { label: "Open", tone: "neutral" } },
  { title: "Negative sentiment on gifting price point", brand: "harbour", channel: "Instagram", category: "Sentiment", raised: "Mon 14 Dec", owner: "Jess Okoro", status: { label: "Open", tone: "neutral" } },
  { title: "Creator tagged the wrong shade in a caption — corrected", brand: "wella", channel: "Instagram", category: "Correction", raised: "Mon 14 Dec", owner: "Priya Nair", status: { label: "Resolved", tone: "ok" } },
];

// What the CMs logged this month, so the client sees the time behind the work
// (Wella track this in a sheet today). Invented demo figures.
export const COMMUNITY_SUMMARY = {
  hoursLogged: "18.5",
  commentsHandled: "1,240",
  responseTime: "2.4h",
};

// The creators producing content for each brand. A visual roster: a face, who
// they are, and what they have made (a Wella ask, OS10). All invented.
export type Creator = {
  name: string;
  handle: string;
  brand: string;
  platform: string;
  followers: string;
  posts: number;
  status: { label: string; tone: Tone };
};

export const CREATORS: Creator[] = [
  { name: "Maya Okonkwo", handle: "@mayaokonkwo", brand: "wella", platform: "Instagram", followers: "128k", posts: 12, status: { label: "Active", tone: "ok" } },
  { name: "Leo Zhang", handle: "@leozhang.hair", brand: "wella", platform: "TikTok", followers: "540k", posts: 8, status: { label: "Active", tone: "ok" } },
  { name: "Freya Lindqvist", handle: "@freyalindq", brand: "wella", platform: "Instagram", followers: "86k", posts: 5, status: { label: "Reactive", tone: "neutral" } },
  { name: "Jonah Price", handle: "@jonahprice", brand: "wella", platform: "TikTok", followers: "410k", posts: 11, status: { label: "Active", tone: "ok" } },
  { name: "Darius Bell", handle: "@dariusbell", brand: "harbour", platform: "TikTok", followers: "210k", posts: 9, status: { label: "Active", tone: "ok" } },
  { name: "Noor Haddad", handle: "@noorhaddad", brand: "vera", platform: "Instagram", followers: "95k", posts: 7, status: { label: "New", tone: "accent" } },
  { name: "Priya Varma", handle: "@priyavarma", brand: "vera", platform: "TikTok", followers: "150k", posts: 6, status: { label: "Active", tone: "ok" } },
  { name: "Theo Marsh", handle: "@theomarsh", brand: "ode", platform: "YouTube", followers: "320k", posts: 4, status: { label: "Active", tone: "ok" } },
  { name: "Callum Reid", handle: "@callumreid", brand: "fieldday", platform: "Instagram", followers: "48k", posts: 3, status: { label: "New", tone: "accent" } },
  { name: "Sofia Marchetti", handle: "@sofiamarchetti", brand: "norr", platform: "Instagram", followers: "72k", posts: 5, status: { label: "Reactive", tone: "neutral" } },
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
  { period: "November 2026", brand: "All brands", reach: "5.2M", engagement: "341k", delta: "+14%", deltaTone: "ok", status: { label: "Published", tone: "accent" } },
  { period: "November 2026", brand: "Wella Professionals", reach: "2.1M", engagement: "168k", delta: "+26%", deltaTone: "ok", status: { label: "Published", tone: "accent" } },
  { period: "November 2026", brand: "Harbour & Hale", reach: "740k", engagement: "52k", delta: "-4%", deltaTone: "bad", status: { label: "Published", tone: "accent" } },
  { period: "October 2026", brand: "Wella Professionals", reach: "1.7M", engagement: "121k", delta: "+9%", deltaTone: "ok", status: { label: "Published", tone: "accent" } },
];

export type ScopeRow = {
  brand: string;
  sold: number;
  delivered: number;
};

export const SCOPE: ScopeRow[] = [
  { brand: "wella", sold: 16, delivered: 10.5 },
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
  { name: "Elena Marsh", brand: "wella", role: "Brand director, UK", access: { label: "Approver", tone: "accent" }, last: "2h ago" },
  { name: "Ravi Shah", brand: "wella", role: "Social & influencer lead", access: { label: "Approver", tone: "accent" }, last: "5h ago" },
  { name: "Daniel Opoku", brand: "harbour", role: "Head of social", access: { label: "Approver", tone: "accent" }, last: "Yesterday" },
  { name: "Sofia Renn", brand: "vera", role: "Marketing lead", access: { label: "Viewer", tone: "neutral" }, last: "3d ago" },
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
  { number: "CF-2041", brand: "wella", period: "December retainer", amount: "£24,000", due: "Due 31 Dec", status: { label: "Sent", tone: "warn" } },
  { number: "CF-2039", brand: "wella", period: "Campaign — Make It Strong", amount: "£16,500", due: "Due 02 Jan", status: { label: "Sent", tone: "warn" } },
  { number: "CF-2038", brand: "harbour", period: "December retainer", amount: "£9,500", due: "Paid 08 Dec", status: { label: "Paid", tone: "ok" } },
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
  /** The tool's domain, used to pull its favicon as a small logo. */
  site?: string;
  /** One line on what the tool is for. */
  blurb?: string;
};

export const TOOLS: Tool[] = [
  { name: "Spark", category: "Reporting", signIn: "Google SSO", scope: "Campfire + clients", status: { label: "Live", tone: "ok" }, url: "https://staging-campfire-dashboard.vercel.app/", site: "staging-campfire-dashboard.vercel.app", blurb: "Campfire's own performance dashboard." },
  { name: "CreatorLab", category: "Reporting", signIn: "Google SSO", scope: "Campfire + clients", status: { label: "Live", tone: "ok" }, blurb: "Influencer performance and benchmarking." },
  { name: "Later", category: "Creative", signIn: "Shared login", scope: "All clients", status: { label: "Live", tone: "ok" }, site: "later.com", blurb: "Social scheduling and content calendar." },
  { name: "Frame.io", category: "Creative", signIn: "Ask your account manager", scope: "Per account", status: { label: "Live", tone: "ok" }, site: "frame.io", blurb: "Video review and approvals." },
  { name: "Slack Connect", category: "Comms", signIn: "Invite only", scope: "Per account", status: { label: "Live", tone: "ok" }, site: "slack.com", blurb: "Shared channels with each client team." },
  { name: "Google Drive", category: "Creative", signIn: "Google SSO", scope: "Campfire + clients", status: { label: "Live", tone: "ok" }, site: "drive.google.com", blurb: "Shared drives and asset handover." },
  { name: "Xero", category: "Finance", signIn: "Google SSO", scope: "Campfire only", status: { label: "Live", tone: "ok" }, site: "xero.com", blurb: "Invoicing and spend." },
  { name: "Brandwatch", category: "Reporting", signIn: "Ask your account manager", scope: "Campfire only", status: { label: "Coming soon", tone: "warn" }, site: "brandwatch.com", blurb: "Social listening and audience insight." },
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
  { name: "Meta Ads — Wella Professionals", kind: "Ad platform", scope: "Account", status: { label: "Needs reconnect", tone: "warn" }, detail: "Token expires in 2 days." },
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
  { item: "Ultimate Repair — creator reel v2", brand: "wella", type: "Campaign asset", submitted: "2h ago", waitingOn: "Elena Marsh", status: { label: "Waiting", tone: "warn" } },
  { item: "F1 Academy — hero film v3", brand: "wella", type: "Campaign asset", submitted: "5h ago", waitingOn: "Ravi Shah", status: { label: "Changes requested", tone: "bad" } },
  { item: "Ask for Wella — shade finder", brand: "wella", type: "Organic post", submitted: "Yesterday", waitingOn: "Ravi Shah", status: { label: "Waiting", tone: "warn" } },
  { item: "Gifting Edit — cutdowns", brand: "harbour", type: "Campaign asset", submitted: "Yesterday", waitingOn: "Daniel Opoku", status: { label: "Approved", tone: "ok" } },
  { item: "Studio Sessions ep.04", brand: "ode", type: "Organic post", submitted: "2d ago", waitingOn: "—", status: { label: "Approved", tone: "ok" } },
];
