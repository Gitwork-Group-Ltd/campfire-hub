import { Suspense } from "react";
import { HubShell } from "@/components/hub-shell";
import { DataTable, PageHeader, StatusBadge, rowCells } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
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
  const access = await requirePage("/developers");

  return (
    <HubShell access={access} current="/settings">
      <div className="hub-section-gap">
        <PageHeader
          title="API & MCP"
          subtitle="Hub is something other tools can talk to and Campfire's AI tools can use, not only a website. Everything here runs through the same permission check and account scope as the app."
        />

        <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
          <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
            Authentication
          </h2>
          <p className="hub-subline" style={{ maxWidth: "70ch" }}>
            Every request carries an API key created in Settings. A key belongs to a person or service and
            inherits their permissions, so it can never do more than its owner.
          </p>
          <pre className="hub-code">
{`curl https://hub.campfire.co.uk/v1/accounts \\
  -H "Authorization: Bearer cfh_live_…"`}
          </pre>
        </section>

        <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
          <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
            REST endpoints
          </h2>
          <DataTable
            columns={["Method", "Path", "Returns"]}
            rows={ENDPOINTS.map(([method, path, note]) => rowCells(
              <span className={`hub-method hub-method-${method.toLowerCase()}`}>{method}</span>,
              <span className="hub-cell-strong" style={{ fontVariantNumeric: "tabular-nums" }}>{path}</span>,
              <span className="hub-cell-sub">{note}</span>,
            ))}
          />
        </section>

        <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
          <div className="hub-pagehead">
            <div>
              <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
                MCP server
              </h2>
              <p className="hub-subline" style={{ marginTop: "var(--cf-space-2)", maxWidth: "70ch" }}>
                Claude and other AI tools connect over OAuth and act as the signed-in person. Read tools first,
                write tools once the read side is trusted. Permission is checked on every call, not only at connect.
              </p>
            </div>
            <StatusBadge label="Read-only live" tone="warn" />
          </div>
          <DataTable
            columns={["Tool", "Kind", "What it does"]}
            rows={MCP_TOOLS.map(([name, kind, note]) => rowCells(
              <span className="hub-cell-strong" style={{ fontVariantNumeric: "tabular-nums" }}>{name}</span>,
              <StatusBadge label={kind} tone={kind === "Read" ? "ok" : "warn"} />,
              <span className="hub-cell-sub">{note}</span>,
            ))}
          />
        </section>

        <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
          <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
            Webhooks
          </h2>
          <p className="hub-subline" style={{ maxWidth: "70ch" }}>
            Hub signs each delivery so the receiver can check it came from Hub. Subscribe to events such as{" "}
            <code className="hub-inline-code">approval.decided</code> and{" "}
            <code className="hub-inline-code">delivery.updated</code> instead of polling.
          </p>
        </section>
      </div>
    </HubShell>
  );
}

function Loading() {
  return (
    <div className="hub">
      <main className="hub-main">
        <p className="hub-muted">Loading…</p>
      </main>
    </div>
  );
}
