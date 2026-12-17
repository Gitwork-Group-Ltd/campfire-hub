import Link from "next/link";
import { Suspense } from "react";
import { DataTable, HeroHeader, StatusBadge, rowCells } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { API_KEYS, FEATURES, INTEGRATIONS } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/settings");

  return (
      <div className="hub-section-gap">
        <HeroHeader eyebrow="Workspace" title="Settings" />

        <p className="hub-note">
          Workspace and account setup: the services Hub connects to, the keys
          that reach its API, and what each account can see.
        </p>

        {/* Integrations */}
        <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
          <div className="hub-pagehead">
            <div>
              <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
                Integrations
              </h2>
              <p className="hub-subline" style={{ marginTop: "var(--cf-space-2)" }}>
                Services Hub connects to. Account connections are approved by the client, so no one at Campfire handles their password.
              </p>
            </div>
            <span className="hub-btn-ghost">Connect a service</span>
          </div>
          <DataTable
            columns={["Service", "Type", "Scope", "State", "Detail"]}
            rows={INTEGRATIONS.map((i) => rowCells(
              <span className="hub-cell-strong">{i.name}</span>,
              <span className="hub-cell-sub">{i.kind}</span>,
              <span className="hub-cell-sub">{i.scope}</span>,
              <StatusBadge label={i.status.label} tone={i.status.tone} />,
              <span className="hub-cell-sub">{i.detail}</span>,
            ))}
          />
        </section>

        {/* API keys */}
        <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
          <div className="hub-pagehead">
            <div>
              <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
                API keys
              </h2>
              <p className="hub-subline" style={{ marginTop: "var(--cf-space-2)" }}>
                Keys for Campfire&apos;s own tooling. The full key shows once; only a hash is stored. A key can never do more than its owner.
              </p>
            </div>
            <span className="hub-btn-ghost">Create key</span>
          </div>
          <DataTable
            columns={["Label", "Key", "Owner", "Last used", "Status"]}
            rows={API_KEYS.map((k) => rowCells(
              <span className="hub-cell-strong">{k.label}</span>,
              <span className="hub-cell-sub" style={{ fontVariantNumeric: "tabular-nums" }}>{k.prefix}</span>,
              <span className="hub-cell-sub">{k.owner}</span>,
              <span className="hub-cell-sub">{k.lastUsed}</span>,
              <StatusBadge label={k.status.label} tone={k.status.tone} />,
            ))}
          />
        </section>

        {/* Feature toggles */}
        <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
          <div>
            <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
              Feature toggles
            </h2>
            <p className="hub-subline" style={{ marginTop: "var(--cf-space-2)" }}>
              Switch a product on or off per account. A switched-off feature leaves the sidebar and its API routes refuse requests, it is not just hidden.
            </p>
          </div>
          <div className="hub-card" style={{ padding: 0 }}>
            {FEATURES.map((f, i) => (
              <div
                key={f.id}
                className="hub-toggle-row"
                style={{ borderTop: i === 0 ? "none" : "1px solid var(--cf-border-on-dark)" }}
              >
                <div>
                  <p className="hub-cell-strong" style={{ margin: 0 }}>
                    {f.name}
                  </p>
                  <p className="hub-subline" style={{ margin: "2px 0 0" }}>
                    {f.detail}
                  </p>
                </div>
                <span className={`hub-switch${f.on ? " is-on" : ""}`} aria-hidden="true">
                  <span className="hub-switch-knob" />
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Developer docs */}
        <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
          <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
            Developers
          </h2>
          <div className="hub-tiles">
            <Link href="/developers" className="hub-card hub-account-card">
              <p className="hub-cell-strong" style={{ margin: 0, fontSize: "18px" }}>
                API &amp; MCP
              </p>
              <p className="hub-subline" style={{ marginTop: "var(--cf-space-3)" }}>
                REST endpoints, API-key auth, webhooks and the MCP server for Claude and other AI tools.
              </p>
              <p className="hub-link" style={{ marginTop: "var(--cf-space-4)" }}>
                Open developer docs →
              </p>
            </Link>
            <Link href="/design-system" className="hub-card hub-account-card">
              <p className="hub-cell-strong" style={{ margin: 0, fontSize: "18px" }}>
                Design system
              </p>
              <p className="hub-subline" style={{ marginTop: "var(--cf-space-3)" }}>
                The living catalogue: tokens, icons and every shared component, so the build stays consistent and nothing is re-rolled.
              </p>
              <p className="hub-link" style={{ marginTop: "var(--cf-space-4)" }}>
                Open the catalogue →
              </p>
            </Link>
          </div>
        </section>
      </div>
  );
}

function Loading() {
  return <p className="hub-muted">Loading…</p>;
}
