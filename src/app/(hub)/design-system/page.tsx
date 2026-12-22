import {
  BadgeCheck,
  BarChart3,
  Bell,
  Calendar,
  Check,
  ClipboardList,
  Contact,
  Download,
  ExternalLink,
  Home,
  type LucideIcon,
  LayoutGrid,
  Megaphone,
  Paperclip,
  Plus,
  Receipt,
  Search,
  Settings,
  Share2,
  Target,
  Trash2,
  Users,
} from "lucide-react";
import { Suspense } from "react";
import {
  Avatar,
  BrandBar,
  Breadcrumb,
  Button,
  Card,
  CardHead,
  CardLabel,
  Chip,
  CodeBlock,
  DataTable,
  EmptyState,
  FeatureTile,
  FeatureTileGrid,
  Field,
  InlineCode,
  Input,
  LinkCard,
  Meter,
  PageHeader,
  Rows,
  RowItem,
  SectionHeader,
  Select,
  Stack,
  StatCard,
  StatTile,
  StatTiles,
  StatusBadge,
  Switch,
  Tag,
  TextLink,
  PageSkeleton,
  rowCells,
} from "@/components/hub/ui";
import { FiltersDemo } from "./filters-demo";
import { requirePage } from "@/lib/auth/guard";
import type { Tone } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

const TONES: Tone[] = ["ok", "warn", "bad", "accent", "neutral"];

const COLOURS: { name: string; token: string }[] = [
  { name: "Amber (signature)", token: "--cf-amber" },
  { name: "Amber hover", token: "--cf-orange-ember" },
  { name: "Amber tint", token: "--cf-orange-300" },
  { name: "Flame (emphasis)", token: "--cf-flame" },
  { name: "Espresso", token: "--cf-espresso" },
  { name: "Cocoa", token: "--cf-cocoa" },
  { name: "Taupe", token: "--cf-taupe" },
  { name: "Ink", token: "--cf-ink" },
  { name: "Surface", token: "--cf-surface-dark" },
  { name: "Surface 2", token: "--cf-surface-dark-2" },
  { name: "On-dark", token: "--cf-on-dark" },
  { name: "On-dark 2", token: "--cf-on-dark-secondary" },
  { name: "Border", token: "--cf-border-on-dark" },
  { name: "Status ok", token: "--cf-status-ok" },
  { name: "Status warn", token: "--cf-status-warn" },
  { name: "Status bad", token: "--cf-status-bad" },
];

const SPACING = ["--cf-space-1", "--cf-space-2", "--cf-space-3", "--cf-space-4", "--cf-space-5", "--cf-space-6", "--cf-space-8", "--cf-space-10"];

const ICON_SET: { icon: LucideIcon; name: string }[] = [
  { icon: Home, name: "Home" },
  { icon: ClipboardList, name: "ClipboardList" },
  { icon: Share2, name: "Share2" },
  { icon: Megaphone, name: "Megaphone" },
  { icon: Target, name: "Target" },
  { icon: BarChart3, name: "BarChart3" },
  { icon: Users, name: "Users" },
  { icon: Contact, name: "Contact" },
  { icon: BadgeCheck, name: "BadgeCheck" },
  { icon: Receipt, name: "Receipt" },
  { icon: LayoutGrid, name: "LayoutGrid" },
  { icon: Settings, name: "Settings" },
  { icon: Plus, name: "Plus" },
  { icon: Check, name: "Check" },
  { icon: Search, name: "Search" },
  { icon: Bell, name: "Bell" },
  { icon: Calendar, name: "Calendar" },
  { icon: Download, name: "Download" },
  { icon: Paperclip, name: "Paperclip" },
  { icon: ExternalLink, name: "ExternalLink" },
  { icon: Trash2, name: "Trash2" },
];

async function Section() {
  await requirePage("/design-system");

  return (
    <Stack>
      <PageHeader
        title="Design system"
        subtitle="The one set of foundations and components every Hub page is built from. Use these instead of re-rolling markup. Colour, type and spacing come from the --cf-* tokens in DESIGN.md."
      />

      {/* FOUNDATIONS -------------------------------------------------- */}
      <Block title="Colour" note="Reference the token, never a raw hex.">
        <div className="hub-ds-swatches">
          {COLOURS.map((c) => (
            <div key={c.token} className="hub-ds-swatch">
              <span className="hub-ds-chip" style={{ background: `var(${c.token})` }} />
              <span className="hub-ds-name">{c.name}</span>
              <InlineCode>{c.token}</InlineCode>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Type" note="Set with the brand type scale.">
        <div className="hub-ds-stack">
          <p className="hub-hero">Hero serif — 56</p>
          <h2 className="hub-page-title">Page title — 28</h2>
          <p className="hub-ds-body">Body — 15. The default paragraph size for reading.</p>
          <p className="hub-subline">Subline — a quieter line under a title.</p>
          <p className="hub-card-label">Card label — 12, upper</p>
        </div>
      </Block>

      <Block title="Spacing" note="An 8pt-based scale; use the step, not a pixel value.">
        <div className="hub-ds-stack">
          {SPACING.map((s) => (
            <div key={s} className="hub-ds-spacerow">
              <span className="hub-ds-bar" style={{ width: `var(${s})` }} />
              <InlineCode>{s}</InlineCode>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Icons" note="lucide-react. Import the named icon; never hand-draw an SVG.">
        <div className="hub-ds-icons">
          {ICON_SET.map(({ icon: Icon, name }) => (
            <div key={name} className="hub-ds-icon">
              <Icon size={20} strokeWidth={1.8} />
              <span className="hub-ds-name">{name}</span>
            </div>
          ))}
        </div>
      </Block>

      {/* COMPONENTS --------------------------------------------------- */}
      <Block title="Buttons" note="One solid (primary) per view; ghost for the rest.">
        <div className="hub-row" style={{ flexWrap: "wrap", gap: "var(--cf-space-3)" }}>
          <Button variant="solid">Primary action</Button>
          <Button>Ghost action</Button>
          <Button variant="solid" size="sm">Small solid</Button>
          <Button size="sm">Small ghost</Button>
        </div>
      </Block>

      <Block title="Status, tags & chips">
        <div className="hub-ds-stack">
          <div className="hub-row" style={{ flexWrap: "wrap", gap: "var(--cf-space-3)" }}>
            {TONES.map((t) => (
              <StatusBadge key={t} label={t} tone={t} />
            ))}
          </div>
          <div className="hub-row" style={{ flexWrap: "wrap", gap: "var(--cf-space-3)" }}>
            <Tag>CONFIDENTIAL</Tag>
            <Chip active>All brands</Chip>
            <Chip>Lumen Beauty</Chip>
            <Chip>Harbour &amp; Hale</Chip>
          </div>
        </div>
      </Block>

      <Block title="Stat cards" note="One anatomy: label → figure → footer pinned to the bottom. A row shares one plane.">
        <div className="hub-grid hub-grid-3">
          <StatCard
            label="Needs attention"
            value="2"
            foot={<p className="hub-subline">2 deliverables due.</p>}
          />
          <StatCard
            label="Delivered"
            value="64"
            unit="%"
            foot={<Meter pct={64} />}
          />
          <StatCard
            label="Next report"
            value="Fri 15 Jan"
            variant="date"
            foot={<p><Chip>15 days left</Chip></p>}
          />
        </div>
      </Block>

      <Block title="Cards & stat tiles">
        <StatTiles>
          <StatTile label="Overdue" value="2" note="Needs attention" tone="bad" />
          <StatTile label="In review" value="1" note="Awaiting sign-off" tone="warn" />
          <StatTile label="Delivered" value="12" note="+3 vs last month" tone="ok" />
        </StatTiles>
        <Card>
          <CardLabel>Card</CardLabel>
          <p className="hub-subline" style={{ margin: 0 }}>A padded surface panel. Group related content inside one.</p>
        </Card>
      </Block>

      <Block title="Section header, card head & link cards" note="One section heading, card header and 'open this' tile — use these, never a hand-rolled h2 or inline-margin card.">
        <Stack gap="tight">
          <SectionHeader
            title="A section within a page"
            subtitle="The 20px heading that leads a block, with an optional action."
            action={<Button size="sm">Action</Button>}
          />
          <div className="hub-grid hub-grid-3">
            <Card>
              <CardHead title="Winter Glow" sub="Lumen Beauty · Dec" size="lg" end={<StatusBadge label="Live" tone="accent" />} />
              <p className="hub-subline">A card head: title and sub left, status right.</p>
            </Card>
            <LinkCard href="/design-system" title="Open a section" cta="Open →">
              A link tile. The CTA pins to the bottom so a row lines up.
            </LinkCard>
            <LinkCard href="/design-system" title="With a badge" badge={<Chip>Demo</Chip>} cta="Open →">
              The optional badge sits top-right of the title.
            </LinkCard>
          </div>
          <SectionHeader title="Feature tiles" subtitle="An icon-led jump-back-in grid. Retints to the client accent." />
          <FeatureTileGrid>
            <FeatureTile href="/design-system" label="Campaigns" icon={Megaphone} />
            <FeatureTile href="/design-system" label="Reports" icon={BarChart3} />
            <FeatureTile href="/design-system" label="Approvers" icon={BadgeCheck} />
          </FeatureTileGrid>
        </Stack>
      </Block>

      <Block title="Table" note="DataTable for columnar data.">
        <DataTable
          columns={["Deliverable", "Owner", "Due", "Status"]}
          rows={[
            rowCells(<span className="hub-cell-strong">Winter hero film</span>, "Jess Okoro", <span className="hub-cell-sub">Thu 18 Dec</span>, <StatusBadge label="Overdue" tone="bad" />),
            rowCells(<span className="hub-cell-strong">Gifting reel</span>, "Marco Silva", <span className="hub-cell-sub">Fri 19 Dec</span>, <StatusBadge label="In review" tone="warn" />),
            rowCells(<span className="hub-cell-strong">Unboxing r2</span>, "Priya Nair", <span className="hub-cell-sub">Mon 22 Dec</span>, <StatusBadge label="On track" tone="accent" />),
          ]}
        />
      </Block>

      <Block title="Row list" note="Rows + RowItem for a flat list. Optional leading index; a right-hand end cluster for value, status and actions.">
        <Rows>
          <RowItem
            index="01"
            title="CF-2041"
            sub="Lumen Beauty · December retainer · Due 31 Dec"
            end={<><span className="hub-amount">£18,000</span><StatusBadge label="Sent" tone="warn" /></>}
          />
          <RowItem
            index="02"
            title="CF-2038"
            sub="Harbour & Hale · December retainer · Paid 08 Dec"
            end={<><span className="hub-amount">£9,500</span><StatusBadge label="Paid" tone="ok" /></>}
          />
        </Rows>
      </Block>

      <Block title="Meter, brand bar & filter" note="BrandBar is display only; BrandFilter is the interactive, controlled version — click to toggle.">
        <div className="hub-ds-stack">
          <Meter pct={72} tone="accent" />
          <Meter pct={40} tone="warn" />
          <Meter pct={92} tone="ok" />
          <BrandBar brands={["Lumen Beauty", "Harbour & Hale", "Vera Wilde"]} />
          <FiltersDemo />
        </div>
      </Block>

      <Block title="Switch, avatar & links">
        <div className="hub-row" style={{ flexWrap: "wrap", gap: "var(--cf-space-6)", alignItems: "center" }}>
          <Switch checked label="Enabled" />
          <Switch label="Disabled" />
          <Avatar initials="DV" />
          <TextLink href="/design-system">A text link</TextLink>
          <Breadcrumb href="/accounts">Accounts</Breadcrumb>
        </div>
      </Block>

      <Block title="Code">
        <div className="hub-ds-stack">
          <p className="hub-subline" style={{ margin: 0 }}>
            Inline: <InlineCode>requirePage(&quot;/work&quot;)</InlineCode>
          </p>
          <CodeBlock>{`import { Button, Card } from "@/components/hub/ui";

<Button variant="solid">Save</Button>`}</CodeBlock>
        </div>
      </Block>

      <Block title="Forms & validation" note="Validate on blur and submit. Cap length with maxLength and keep the same rules on the server action.">
        <div className="hub-form">
          <Field label="Client name" count={{ value: 7, max: 50 }}>
            <Input defaultValue="L'Oréal" maxLength={50} />
          </Field>
          <Field label="Workspace label" optional hint="Defaults to the name." count={{ value: 0, max: 40 }}>
            <Input placeholder="L'Oréal" maxLength={40} />
          </Field>
          <Field label="Accent colour" optional error="Use a 6-digit hex like #FFA11A.">
            <Input defaultValue="red" aria-invalid maxLength={7} />
          </Field>
          <Field label="Account manager" optional>
            <Select defaultValue="">
              <option value="">Assign later</option>
              <option value="1">Sam Ellison</option>
            </Select>
          </Field>
        </div>
      </Block>

      <Block title="Motion" note="Use the --cf-motion-* tokens and cf-animate-* classes. prefers-reduced-motion is handled globally.">
        <div className="hub-row">
          <span className="hub-chip cf-animate-fade">fade</span>
          <span className="hub-chip cf-animate-pop">pop</span>
          <span className="hub-chip cf-animate-rise">rise</span>
        </div>
      </Block>

      <Block title="Empty state">
        <EmptyState title="Nothing here yet" note="Shown when a list or table has no rows." />
      </Block>
    </Stack>
  );
}

/** A labelled section of the catalogue. */
function Block({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="hub-ds-block">
      <div className="hub-ds-head">
        <h2 className="hub-ds-title">{title}</h2>
        {note ? <p className="hub-subline" style={{ margin: 0 }}>{note}</p> : null}
      </div>
      {children}
    </section>
  );
}
