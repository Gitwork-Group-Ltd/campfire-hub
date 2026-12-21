"use client";

import { Check, Plus, UserCog } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Alert, Button, Field, Input, PageHeader, Select } from "@/components/hub/ui";
import { Modal } from "@/components/hub/ui-client";
import type { AdminClient, AdminStaff } from "@/lib/clients/admin";
import type { FeatureKey } from "@/lib/clients/features";
import { assignManagerAction, createClientAction, setFeatureAction } from "./actions";

type CatalogueItem = { key: FeatureKey; label: string };
type Notice = { tone: "success" | "error"; text: string } | null;

export function ClientsManager({
  clients,
  staff,
  catalogue,
}: {
  clients: AdminClient[];
  staff: AdminStaff[];
  catalogue: CatalogueItem[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<Notice>(null);
  const [newOpen, setNewOpen] = useState(false);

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

  return (
    <div className="hub-section-gap">
      <PageHeader
        title="Clients"
        subtitle="Onboard a client, turn features on or off, and assign an account manager. Changes take effect for that client straight away."
        action={
          <Button variant="solid" onClick={() => setNewOpen(true)}>
            <Plus size={16} /> New client
          </Button>
        }
      />

      {notice ? (
        <Alert tone={notice.tone === "success" ? "success" : "danger"}>{notice.text}</Alert>
      ) : null}

      {clients.length === 0 ? (
        <div className="hub-card">
          <p className="hub-muted">No clients yet. Create the first one to set up their hub.</p>
        </div>
      ) : (
        <div className="hub-section-gap">
          {clients.map((client) => (
            <ClientRow
              key={client.accountId}
              client={client}
              staff={staff}
              catalogue={catalogue}
              pending={pending}
              onToggle={(feature, enabled) =>
                run(
                  () => setFeatureAction(client.accountId, feature, enabled),
                  `${enabled ? "Enabled" : "Disabled"} ${labelFor(catalogue, feature)} for ${client.name}.`,
                )
              }
              onAssign={(managerId) =>
                run(() => assignManagerAction(client.accountId, managerId), `Account manager updated for ${client.name}.`)
              }
            />
          ))}
        </div>
      )}

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="New client">
        <NewClientForm
          staff={staff}
          catalogue={catalogue}
          pending={pending}
          onCancel={() => setNewOpen(false)}
          onCreate={(input) => {
            run(() => createClientAction(input), `${input.name} created.`);
            setNewOpen(false);
          }}
        />
      </Modal>
    </div>
  );
}

function ClientRow({
  client,
  staff,
  catalogue,
  pending,
  onToggle,
  onAssign,
}: {
  client: AdminClient;
  staff: AdminStaff[];
  catalogue: CatalogueItem[];
  pending: boolean;
  onToggle: (feature: FeatureKey, enabled: boolean) => void;
  onAssign: (managerId: string) => void;
}) {
  const enabled = new Set(client.features);
  const menu = catalogue.filter((c) => enabled.has(c.key)).map((c) => client.navLabels[c.key] ?? c.label);

  return (
    <div className="hub-card hub-client-row">
      <div className="hub-client-head">
        <div>
          <div className="hub-pagehead" style={{ gap: "var(--cf-space-3)" }}>
            <h2 className="hub-cell-strong" style={{ margin: 0, fontSize: "18px" }}>
              {client.workspaceLabel ?? client.name}
            </h2>
            {client.isDemo ? <span className="hub-chip">Demo</span> : null}
          </div>
          <p className="hub-subline" style={{ marginTop: "var(--cf-space-2)" }}>
            {client.features.length} feature{client.features.length === 1 ? "" : "s"} on · {client.memberCount} member
            {client.memberCount === 1 ? "" : "s"}
          </p>
        </div>

        <label className="hub-manager-pick">
          <span className="hub-field-label">
            <UserCog size={14} /> Account manager
          </span>
          <Select
            value={client.lead?.userId ?? ""}
            disabled={pending}
            onChange={(e) => {
              if (e.target.value) onAssign(e.target.value);
            }}
          >
            <option value="">Unassigned</option>
            {staff.map((s) => (
              <option key={s.userId} value={s.userId}>
                {s.name}
              </option>
            ))}
          </Select>
        </label>
      </div>

      <div className="hub-feature-grid">
        {catalogue.map((feature) => {
          const on = enabled.has(feature.key);
          const renamed = client.navLabels[feature.key];
          return (
            <button
              key={feature.key}
              type="button"
              className="hub-feature-toggle"
              aria-pressed={on}
              disabled={pending}
              onClick={() => onToggle(feature.key, !on)}
            >
              <span className="hub-feature-check">{on ? <Check size={14} /> : null}</span>
              <span className="hub-feature-name">
                {feature.label}
                {renamed ? <span className="hub-feature-rename"> → {renamed}</span> : null}
              </span>
            </button>
          );
        })}
      </div>

      <div className="hub-client-preview">
        <span className="hub-field-label">Client sees</span>
        <div className="hub-preview-chips">
          {menu.length === 0 ? (
            <span className="hub-muted">Nothing yet. Turn on a feature.</span>
          ) : (
            menu.map((label) => (
              <span key={label} className="hub-chip">
                {label}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

type NewClientInput = { name: string; workspaceLabel?: string; features: string[]; managerId?: string; accent?: string };

function NewClientForm({
  staff,
  catalogue,
  pending,
  onCancel,
  onCreate,
}: {
  staff: AdminStaff[];
  catalogue: CatalogueItem[];
  pending: boolean;
  onCancel: () => void;
  onCreate: (input: NewClientInput) => void;
}) {
  const [name, setName] = useState("");
  const [workspaceLabel, setWorkspaceLabel] = useState("");
  const [managerId, setManagerId] = useState("");
  const [accent, setAccent] = useState("");
  // Sensible defaults for a new client: the delivery and performance core.
  const [features, setFeatures] = useState<Set<FeatureKey>>(
    () => new Set<FeatureKey>(["home", "work", "organic-social", "campaigns", "reports", "approvers"]),
  );

  function toggle(key: FeatureKey) {
    setFeatures((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const canSubmit = name.trim().length > 0 && !pending;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!canSubmit) return;
        onCreate({
          name: name.trim(),
          workspaceLabel: workspaceLabel.trim() || undefined,
          features: [...features],
          managerId: managerId || undefined,
          accent: accent.trim() || undefined,
        });
      }}
      className="hub-form"
    >
      <Field label="Client name">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="L'Oréal" autoFocus />
      </Field>
      <Field label="Workspace label" hint="What the client sees as their space. Defaults to the name.">
        <Input value={workspaceLabel} onChange={(e) => setWorkspaceLabel(e.target.value)} placeholder="L'Oréal" />
      </Field>

      <Field label="Features" hint="Turn on what this client gets. You can change this any time.">
        <div className="hub-feature-grid">
          {catalogue.map((feature) => {
            const on = features.has(feature.key);
            return (
              <button
                key={feature.key}
                type="button"
                className="hub-feature-toggle"
                aria-pressed={on}
                onClick={() => toggle(feature.key)}
              >
                <span className="hub-feature-check">{on ? <Check size={14} /> : null}</span>
                <span className="hub-feature-name">{feature.label}</span>
              </button>
            );
          })}
        </div>
      </Field>

      <Field label="Account manager" hint="Optional. The Campfire lead for this client.">
        <Select value={managerId} onChange={(e) => setManagerId(e.target.value)}>
          <option value="">Assign later</option>
          {staff.map((s) => (
            <option key={s.userId} value={s.userId}>
              {s.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Accent colour" hint="Optional. A hex like #FFA11A. Leave blank to use Campfire amber.">
        <Input value={accent} onChange={(e) => setAccent(e.target.value)} placeholder="#FFA11A" />
      </Field>

      <div className="hub-form-actions">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="solid" type="submit">
          Create client
        </Button>
      </div>
    </form>
  );
}

function labelFor(catalogue: CatalogueItem[], key: FeatureKey): string {
  return catalogue.find((c) => c.key === key)?.label ?? key;
}
