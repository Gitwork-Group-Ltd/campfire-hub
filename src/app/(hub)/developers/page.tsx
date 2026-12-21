import { Suspense } from "react";
import { PageSkeleton, CodeBlock, DataTable, HeroHeader, SectionHeader, Stack, StatusBadge, rowCells } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

const ENDPOINTS: Array<[string, string, string]> = [
  ["GET", "/v1/accounts", "Accounts the key's owner can see"],
  ["GET", "/v1/accounts/{id}/approvals", "Approvals for one account"],
  ["POST", "/v1/accounts/{id}/approvals/{itemId}/decide", "Approve or request changes"],
  ["GET", "/v1/accounts/{id}/delivery", "Delivery plan and updates"],
  ["POST", "/v1/accounts/{id}/delivery/updates", "Post a weekly update"],
  ["GET", "/v1/accounts/{id}/performance", "CreatorLab figures, server-side"],
];

const MCP_TOOLS: Array<[string, string, string]> = [
  ["accounts.list", "Read", "List accounts the person can see"],
  ["approvals.pending", "Read", "What is waiting for approval"],
  ["delivery.latest", "Read", "Latest delivery update for an account"],
  ["delivery.postUpdate", "Write", "Post a weekly update"],
  ["approvals.decide", "Write", "Record a decision"],
];

async function Section() {
  await requirePage("/developers");

  return (
      <div className="hub-section-gap">
        <HeroHeader eyebrow="Workspace" title="API & MCP" />

        <p className="hub-note">
          Hub is something other tools can talk to and Campfire&apos;s AI tools can
          use, not only a website. Everything here runs through the same
          permission check and account scope as the app.
        </p>

        <Stack gap="tight">
          <SectionHeader title="Authentication" />
          <p className="hub-subline hub-prose">
            Every request carries an API key created in Settings. A key belongs to a person or service and
            inherits their permissions, so it can never do more than its owner.
          </p>
          <CodeBlock>
{`curl https://hub.campfire.co.uk/v1/accounts \\
  -H "Authorization: Bearer cfh_live_…"`}
          </CodeBlock>
        </Stack>

        <Stack gap="tight">
          <SectionHeader title="REST endpoints" />
          <DataTable
            columns={["Method", "Path", "Returns"]}
            rows={ENDPOINTS.map(([method, path, note]) => rowCells(
              <span className={`hub-method hub-method-${method.toLowerCase()}`}>{method}</span>,
              <span className="hub-cell-strong hub-tabular">{path}</span>,
              <span className="hub-cell-sub">{note}</span>,
            ))}
          />
        </Stack>

        <Stack gap="tight">
          <SectionHeader
            title="MCP server"
            subtitle="Claude and other AI tools connect over OAuth and act as the signed-in person. Read tools first, write tools once the read side is trusted. Permission is checked on every call, not only at connect."
            action={<StatusBadge label="Read-only live" tone="warn" />}
          />
          <DataTable
            columns={["Tool", "Kind", "What it does"]}
            rows={MCP_TOOLS.map(([name, kind, note]) => rowCells(
              <span className="hub-cell-strong hub-tabular">{name}</span>,
              <StatusBadge label={kind} tone={kind === "Read" ? "ok" : "warn"} />,
              <span className="hub-cell-sub">{note}</span>,
            ))}
          />
        </Stack>

        <Stack gap="tight">
          <SectionHeader title="Webhooks" />
          <p className="hub-subline hub-prose">
            Hub signs each delivery so the receiver can check it came from Hub. Subscribe to events such as{" "}
            <code className="hub-inline-code">approval.decided</code> and{" "}
            <code className="hub-inline-code">delivery.updated</code> instead of polling.
          </p>
        </Stack>
      </div>
  );
}

