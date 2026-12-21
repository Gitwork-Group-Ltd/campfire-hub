import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import {
  type IntegrationKey,
  type IntegrationStatus,
  isIntegrationKey,
  isIntegrationStatus,
} from "./catalogue";

/**
 * Read model for the Integrations admin page. Goes through the signed-in
 * person's Supabase client, so row-level security applies: only an admin
 * (accounts.manage) sees any rows, and the route is gated to the same.
 */

export type ClientIntegrationState = {
  key: IntegrationKey;
  status: IntegrationStatus;
  lastSyncedAt: string | null;
};

export type IntegrationsClient = {
  accountId: string;
  name: string;
  displayName: string;
  isDemo: boolean;
  /** Only integrations that have a row; absent means never connected. */
  connections: Record<string, ClientIntegrationState>;
  connectedCount: number;
};

export type IntegrationsAdminData = { clients: IntegrationsClient[] };

type AccountRow = { id: string; name: string; is_demo: boolean };
type ConfigRow = { account_id: string; display_name: string | null };
type IntegrationRow = {
  account_id: string;
  integration_key: string;
  status: string;
  last_synced_at: string | null;
};

/** Load the clients and each client's integration connection state. */
export async function loadIntegrationsAdmin(supabase: SupabaseClient): Promise<IntegrationsAdminData> {
  const [accountsRes, configsRes, integrationsRes] = await Promise.all([
    supabase.from("accounts").select("id, name, is_demo").is("archived_at", null).order("name"),
    supabase.from("client_configs").select("account_id, display_name"),
    supabase.from("client_integrations").select("account_id, integration_key, status, last_synced_at"),
  ]);

  const accounts = (accountsRes.data ?? []) as AccountRow[];
  const configs = (configsRes.data ?? []) as ConfigRow[];
  const integrations = (integrationsRes.data ?? []) as IntegrationRow[];
  const nameByAccount = new Map(configs.map((c) => [c.account_id, c.display_name] as const));

  const clients: IntegrationsClient[] = accounts.map((account) => {
    const connections: Record<string, ClientIntegrationState> = {};
    for (const row of integrations) {
      if (row.account_id !== account.id || !isIntegrationKey(row.integration_key)) continue;
      const status: IntegrationStatus = isIntegrationStatus(row.status) ? row.status : "disconnected";
      connections[row.integration_key] = { key: row.integration_key, status, lastSyncedAt: row.last_synced_at };
    }
    const connectedCount = Object.values(connections).filter((c) => c.status === "connected").length;

    return {
      accountId: account.id,
      name: account.name,
      displayName: nameByAccount.get(account.id) ?? account.name,
      isDemo: account.is_demo,
      connections,
      connectedCount,
    };
  });

  return { clients };
}
