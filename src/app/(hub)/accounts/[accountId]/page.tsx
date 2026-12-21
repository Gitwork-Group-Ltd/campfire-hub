import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  Button,
  Card,
  CardHead,
  CardLabel,
  DataTable,
  PageHeader,
  PageSkeleton,
  Rows,
  RowItem,
  SectionHeader,
  Stack,
  StatTile,
  StatTiles,
  StatusBadge,
  rowCells,
} from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";
import { APPROVALS, DELIVERABLES, TOOLS } from "@/lib/demo/data";

type Params = { accountId: string };

export default function AccountPage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Account params={params} />
    </Suspense>
  );
}

async function Account({ params }: { params: Promise<Params> }) {
  const { accountId } = await params;
  await requirePage("/accounts/[accountId]", { accountId });

  const supabase = await createClient();
  const { data: account } = await supabase
    .from("accounts")
    .select("id, name, is_demo")
    .eq("id", accountId)
    .maybeSingle();

  if (!account) notFound();

  const approvals = APPROVALS.slice(0, 3);
  const delivery = DELIVERABLES.slice(0, 4);
  const clientTools = TOOLS.filter((t) => t.scope !== "Campfire only").slice(0, 4);

  return (
      <div className="hub-section-gap">
        <div>
          <p className="hub-backlink">
            <Link href="/accounts" className="hub-link">
              ← All accounts
            </Link>
          </p>
          <PageHeader
            title={account.name}
            subtitle="The client's own view: what's waiting on them, what's live, how it's performing, and the tools they use. This is what a client user sees when they sign in."
            action={<span className="hub-chip">Client view</span>}
          />
        </div>

        {/* Overview */}
        <StatTiles>
          <StatTile label="Waiting on you" value={String(approvals.filter((a) => a.status.tone === "warn").length)} note="Approvals to review" tone="warn" />
          <StatTile label="Delivered this month" value="64" unit="%" note="On plan" tone="ok" />
          <StatTile label="Next report" value="Fri 15 Jan" note="December wrap-up" />
          <StatTile label="Live campaigns" value="2" note="Winter Glow, Studio Sessions" />
        </StatTiles>

        {/* Approvals */}
        <Stack gap="tight">
          <SectionHeader title="Needs your approval" />
          <Rows>
            {approvals.map((a) => (
              <RowItem
                key={a.item}
                title={a.item}
                sub={`${a.type} · submitted ${a.submitted}`}
                end={
                  <>
                    <StatusBadge label={a.status.label} tone={a.status.tone} />
                    <Button variant="ghost" size="sm">Request changes</Button>
                    <Button variant="solid" size="sm">Approve</Button>
                  </>
                }
              />
            ))}
          </Rows>
        </Stack>

        {/* Delivery */}
        <Stack gap="tight">
          <SectionHeader title="Delivery" />
          <Card>
            <CardLabel>This week&apos;s update</CardLabel>
            <p className="hub-body">
              Winter Glow is pacing well, the hero film is in final edit for Thursday, and two creator posts are
              with you to approve. Next week we move into the New Year teaser.
            </p>
            <p className="hub-subline">Posted by Priya Nair · Mon 15 Dec</p>
          </Card>
          <DataTable
            columns={["What", "Stage", "Due", "Status"]}
            rows={delivery.map((d) => rowCells(
              <span className="hub-cell-strong">{d.title}</span>,
              <span className="hub-cell-sub">{d.stage}</span>,
              <span className="hub-cell-sub">{d.due}</span>,
              <StatusBadge label={d.status.label} tone={d.status.tone} />,
            ))}
          />
        </Stack>

        {/* Performance */}
        <Stack gap="tight">
          <SectionHeader title="Performance" action={<span className="hub-subline">From CreatorLab · last updated 12 min ago</span>} />
          <StatTiles>
            <StatTile label="Reach (Nov)" value="1.6M" note="+21% vs October" tone="ok" />
            <StatTile label="Engagements" value="118k" note="+18% vs October" tone="ok" />
            <StatTile label="Engagement rate" value="4.6" unit="%" note="Above benchmark" tone="ok" />
            <StatTile label="Creator posts" value="24" note="6 creators" />
          </StatTiles>
        </Stack>

        {/* Tools */}
        <Stack gap="tight">
          <SectionHeader title="Tools" />
          <div className="hub-tiles">
            {clientTools.map((t) => (
              <Card key={t.name}>
                <CardHead
                  title={t.name}
                  end={<StatusBadge label={t.status.label} tone={t.status.tone} />}
                />
                <p className="hub-subline">{t.category} · {t.signIn}</p>
              </Card>
            ))}
          </div>
        </Stack>
      </div>
  );
}
