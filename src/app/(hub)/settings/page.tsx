import { Suspense } from "react";
import {
  PageSkeleton,
  HeroHeader,
  LinkCard,
  RowItem,
  Rows,
  SectionHeader,
  Stack,
  Switch,
} from "@/components/hub/ui";
import {
  listAccountOptions,
  listApiKeys,
  listInvitations,
  listRoleOptions,
} from "@/lib/admin/registry";
import { requirePage } from "@/lib/auth/guard";
import { FEATURES } from "@/lib/demo/data";
import { ApiKeysManager, DataExportTools, InvitationsManager } from "./settings-admin";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const access = await requirePage("/settings");
  const canKeys = access.permissions.has("api.keys");
  const canInvite = access.kind === "staff" && access.permissions.has("users.invite");
  const canManage = access.permissions.has("accounts.manage");

  const [keys, invitations, roles, accounts] = await Promise.all([
    canKeys ? listApiKeys() : Promise.resolve([]),
    canInvite ? listInvitations() : Promise.resolve([]),
    canInvite ? listRoleOptions() : Promise.resolve([]),
    canInvite || canManage ? listAccountOptions() : Promise.resolve([]),
  ]);

  return (
    <div className="hub-section-gap">
      <HeroHeader eyebrow="Workspace" title="Settings" />

      <p className="hub-note">
        Workspace and account setup: the services Hub connects to, the keys that reach its API, who gets invited, and
        how long archived data is kept.
      </p>

      {/* Integrations: the live manager lives on its own page. */}
      <Stack gap="tight">
        <SectionHeader
          title="Integrations"
          subtitle="Services Hub connects to, per client. Connections are approved by the client, so no one at Campfire handles their password."
        />
        <div className="hub-tiles">
          <LinkCard href="/integrations" title="Integrations" cta="Open integrations →">
            Connect or disconnect the MCP servers and connectors each client needs. Status updates straight away.
          </LinkCard>
        </div>
      </Stack>

      {/* API keys */}
      {canKeys ? (
        <Stack gap="tight">
          <SectionHeader
            title="API keys"
            subtitle="Keys for Campfire's own tooling. The full key shows once; only a hash is stored. A key can never do more than its owner."
          />
          <ApiKeysManager keys={keys} />
        </Stack>
      ) : null}

      {/* Invitations */}
      {canInvite ? (
        <Stack gap="tight">
          <SectionHeader
            title="Invitations"
            subtitle="Sign-up is invite only. Invite a work email with a role, optionally scoped to one client account. Revoke anything still pending."
          />
          <InvitationsManager invitations={invitations} roles={roles} accounts={accounts} />
        </Stack>
      ) : null}

      {/* Data & retention */}
      {canManage ? (
        <Stack gap="tight">
          <SectionHeader
            title="Data & retention"
            subtitle="Archived people and accounts lose access at once and are deleted for good 30 days later. Export an account's data as JSON before you archive it, or on request."
          />
          <DataExportTools accounts={accounts} />
        </Stack>
      ) : null}

      {/* Feature toggles (presentational; per-account wiring is a later task) */}
      <Stack gap="tight">
        <SectionHeader
          title="Feature toggles"
          subtitle="Switch a product on or off per account. A switched-off feature leaves the sidebar and its API routes refuse requests, it is not just hidden."
        />
        <Rows>
          {FEATURES.map((f) => (
            <RowItem key={f.id} title={f.name} sub={f.detail} end={<Switch checked={f.on} label={f.name} />} />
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
            The living catalogue: tokens, icons and every shared component, so the build stays consistent and nothing is
            re-rolled.
          </LinkCard>
        </div>
      </Stack>
    </div>
  );
}
