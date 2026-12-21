import { Suspense } from "react";
import {
  PageSkeleton,
  Button,
  DataTable,
  HeroHeader,
  LinkCard,
  Rows,
  RowItem,
  SectionHeader,
  Stack,
  StatusBadge,
  Switch,
  rowCells,
} from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { API_KEYS, FEATURES, INTEGRATIONS } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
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
        <Stack gap="tight">
          <SectionHeader
            title="Integrations"
            subtitle="Services Hub connects to. Account connections are approved by the client, so no one at Campfire handles their password."
            action={<Button variant="ghost">Connect a service</Button>}
          />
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
        </Stack>

        {/* API keys */}
        <Stack gap="tight">
          <SectionHeader
            title="API keys"
            subtitle="Keys for Campfire's own tooling. The full key shows once; only a hash is stored. A key can never do more than its owner."
            action={<Button variant="ghost">Create key</Button>}
          />
          <DataTable
            columns={["Label", "Key", "Owner", "Last used", "Status"]}
            rows={API_KEYS.map((k) => rowCells(
              <span className="hub-cell-strong">{k.label}</span>,
              <span className="hub-cell-sub hub-tabular">{k.prefix}</span>,
              <span className="hub-cell-sub">{k.owner}</span>,
              <span className="hub-cell-sub">{k.lastUsed}</span>,
              <StatusBadge label={k.status.label} tone={k.status.tone} />,
            ))}
          />
        </Stack>

        {/* Feature toggles */}
        <Stack gap="tight">
          <SectionHeader
            title="Feature toggles"
            subtitle="Switch a product on or off per account. A switched-off feature leaves the sidebar and its API routes refuse requests, it is not just hidden."
          />
          <Rows>
            {FEATURES.map((f) => (
              <RowItem
                key={f.id}
                title={f.name}
                sub={f.detail}
                end={<Switch checked={f.on} label={f.name} />}
              />
            ))}
          </Rows>
        </Stack>

        {/* Developer docs */}
        <Stack gap="tight">
          <SectionHeader title="Developers" />
          <div className="hub-tiles">
            <LinkCard href="/developers" title="API & MCP" cta="Open developer docs →">
              REST endpoints, API-key auth, webhooks and the MCP server for Claude and other AI tools.
            </LinkCard>
            <LinkCard href="/design-system" title="Design system" cta="Open the catalogue →">
              The living catalogue: tokens, icons and every shared component, so the build stays consistent and nothing is re-rolled.
            </LinkCard>
          </div>
        </Stack>
      </div>
  );
}

