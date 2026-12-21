"use client";

import { Check, Plug } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Alert, Button, PageHeader, StatCard, StatusBadge, Tag } from "@/components/hub/ui";
import type { IntegrationsClient } from "@/lib/integrations/admin";
import {
  INTEGRATION_KEYS,
  INTEGRATIONS,
  type IntegrationKey,
  type IntegrationStatus,
} from "@/lib/integrations/catalogue";
import { setIntegrationAction } from "./actions";

type Notice = { tone: "success" | "error"; text: string } | null;

export function IntegrationsManager({ clients }: { clients: IntegrationsClient[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<Notice>(null);

  function run(action: () => Promise<{ ok: true } | { ok: false; error: string }>, okText: string) {
    setNotice(null);
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        setNotice({ tone: "success", text: okText });
        router.refresh();
      } else {
        setNotice({ tone: "error", text: result.error });
      }
    });
  }

  const liveConnections = clients.reduce((sum, c) => sum + c.connectedCount, 0);

  return (
    <div className="hub-section-gap">
      <PageHeader
        title="Integrations"
        subtitle="The MCP servers and connectors wired to each client. Connect what a client needs; status updates for them straight away. Credentials are held server-side, never here."
      />

      {notice ? (
        <Alert tone={notice.tone === "success" ? "success" : "danger"}>{notice.text}</Alert>
      ) : null}

      <div className="hub-grid hub-grid-3">
        <StatCard
          label="Clients"
          value={String(clients.length)}
          foot={<p className="hub-subline">Each can have its own connections.</p>}
        />
        <StatCard
          label="Live connections"
          value={String(liveConnections)}
          foot={<p className="hub-subline">Across every client.</p>}
        />
        <StatCard
          label="Available"
          value={String(INTEGRATION_KEYS.length)}
          foot={<p className="hub-subline">Integrations in the catalogue.</p>}
        />
      </div>

      {clients.length === 0 ? (
        <div className="hub-card">
          <p className="hub-muted">No clients yet. Create one in Clients, then wire up its integrations here.</p>
        </div>
      ) : (
        <div className="hub-section-gap">
          {clients.map((client) => (
            <IntegrationsRow
              key={client.accountId}
              client={client}
              pending={pending}
              onSet={(key, connect) =>
                run(
                  () => setIntegrationAction(client.accountId, key, connect),
                  `${connect ? "Connected" : "Disconnected"} ${INTEGRATIONS[key].name} for ${client.displayName}.`,
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function IntegrationsRow({
  client,
  pending,
  onSet,
}: {
  client: IntegrationsClient;
  pending: boolean;
  onSet: (key: IntegrationKey, connect: boolean) => void;
}) {
  return (
    <div className="hub-card hub-client-row">
      <div className="hub-client-head">
        <div>
          <div className="hub-pagehead" style={{ gap: "var(--cf-space-3)" }}>
            <h2 className="hub-cell-strong" style={{ margin: 0, fontSize: "18px" }}>
              {client.displayName}
            </h2>
            {client.isDemo ? <span className="hub-chip">Demo</span> : null}
          </div>
          <p className="hub-subline" style={{ marginTop: "var(--cf-space-2)" }}>
            {client.connectedCount} connected · {INTEGRATION_KEYS.length} available
          </p>
        </div>
      </div>

      <div className="hub-integration-grid">
        {INTEGRATION_KEYS.map((key) => {
          const integration = INTEGRATIONS[key];
          const state = client.connections[key];
          const status: IntegrationStatus = state?.status ?? "disconnected";
          const connected = status === "connected";
          return (
            <div key={key} className={`hub-integration${connected ? " is-connected" : ""}`}>
              <div className="hub-integration-top">
                <span className="hub-integration-name">
                  <span className="hub-integration-mark" aria-hidden="true">
                    <Plug size={15} strokeWidth={1.8} />
                  </span>
                  {integration.name}
                </span>
                <Tag>{integration.category}</Tag>
              </div>
              <p className="hub-integration-desc">{integration.description}</p>
              <div className="hub-integration-foot">
                <StatusBadge label={statusLabel(status)} tone={statusTone(status)} />
                <Button
                  size="sm"
                  variant={connected ? "ghost" : "solid"}
                  disabled={pending}
                  onClick={() => onSet(key, !connected)}
                >
                  {connected ? "Disconnect" : (<><Check size={14} /> Connect</>)}
                </Button>
              </div>
              {state?.lastSyncedAt ? (
                <p className="hub-integration-sync">Last synced {formatSync(state.lastSyncedAt)}</p>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function statusLabel(status: IntegrationStatus): string {
  if (status === "connected") return "Connected";
  if (status === "error") return "Error";
  return "Not connected";
}

function statusTone(status: IntegrationStatus): "ok" | "bad" | "neutral" {
  if (status === "connected") return "ok";
  if (status === "error") return "bad";
  return "neutral";
}

function formatSync(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "recently";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
