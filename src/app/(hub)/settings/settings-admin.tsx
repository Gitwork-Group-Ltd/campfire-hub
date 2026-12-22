"use client";

import { useState, useTransition } from "react";
import { Alert, Button, DataTable, Field, Input, Select, StatusBadge, rowCells } from "@/components/hub/ui";
import type { AccountOption, ApiKeyRow, InvitationRow, RoleOption } from "@/lib/admin/registry";
import {
  createApiKey,
  createInvitation,
  exportAccountData,
  revokeApiKey,
  revokeInvitation,
} from "./actions";

function shortDate(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// --- API keys --------------------------------------------------------------

export function ApiKeysManager({ keys }: { keys: ApiKeyRow[] }) {
  const [name, setName] = useState("");
  const [newKey, setNewKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function create() {
    startTransition(async () => {
      setError(null);
      setNewKey(null);
      const res = await createApiKey(name);
      if (res.ok) {
        setNewKey(res.key);
        setName("");
      } else {
        setError(res.error);
      }
    });
  }

  function revoke(id: string) {
    startTransition(async () => {
      setError(null);
      const res = await revokeApiKey(id);
      if (!res.ok) setError(res.error);
    });
  }

  return (
    <div className="admin-block">
      <div className="admin-form-row">
        <Field label="New key name" hint="What uses it, e.g. “Scoro sync”.">
          <Input value={name} maxLength={80} placeholder="Reporting export" onChange={(e) => setName(e.target.value)} />
        </Field>
        <Button variant="solid" disabled={pending || name.trim().length === 0} onClick={create}>
          Create key
        </Button>
      </div>

      {newKey ? (
        <Alert tone="success" title="Copy this key now">
          <p>It won&apos;t be shown again. Only a hash is stored.</p>
          <code className="admin-key-reveal">{newKey}</code>
        </Alert>
      ) : null}
      {error ? <Alert tone="danger" title="Something went wrong">{error}</Alert> : null}

      <DataTable
        columns={["Name", "Key", "Created by", "Created", "Status", ""]}
        rows={keys.map((k) =>
          rowCells(
            <span className="hub-cell-strong">{k.name}</span>,
            <span className="hub-cell-sub hub-tabular">{k.prefix}</span>,
            <span className="hub-cell-sub">{k.createdByName ?? "—"}</span>,
            <span className="hub-cell-sub">{shortDate(k.createdAt)}</span>,
            <StatusBadge label={k.status === "active" ? "Active" : "Revoked"} tone={k.status === "active" ? "ok" : "neutral"} />,
            k.status === "active" ? (
              <Button variant="ghost" size="sm" disabled={pending} onClick={() => revoke(k.id)}>
                Revoke
              </Button>
            ) : (
              <span className="hub-cell-sub">—</span>
            ),
          ),
        )}
      />
    </div>
  );
}

// --- Invitations -----------------------------------------------------------

export function InvitationsManager({
  invitations,
  roles,
  accounts,
}: {
  invitations: InvitationRow[];
  roles: RoleOption[];
  accounts: AccountOption[];
}) {
  const [email, setEmail] = useState("");
  const [roleId, setRoleId] = useState(roles[0]?.id ?? "");
  const [accountId, setAccountId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function invite() {
    startTransition(async () => {
      setError(null);
      setOk(null);
      const res = await createInvitation({ email, roleId, accountId: accountId || null });
      if (res.ok) {
        setOk(`Invitation created for ${email.trim().toLowerCase()}.`);
        setEmail("");
      } else {
        setError(res.error);
      }
    });
  }

  function revoke(id: string) {
    startTransition(async () => {
      setError(null);
      const res = await revokeInvitation(id);
      if (!res.ok) setError(res.error);
    });
  }

  const statusTone = (s: InvitationRow["status"]) => (s === "accepted" ? "ok" : s === "revoked" ? "neutral" : "warn");
  const statusLabel = (s: InvitationRow["status"]) => s[0].toUpperCase() + s.slice(1);

  return (
    <div className="admin-block">
      <div className="admin-form-grid">
        <Field label="Work email">
          <Input
            type="email"
            value={email}
            maxLength={160}
            placeholder="name@campfire.co.uk"
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Role">
          <Select value={roleId} onChange={(e) => setRoleId(e.target.value)}>
            <optgroup label="Campfire staff">
              {roles.filter((r) => r.kind === "staff").map((r) => (
                <option key={r.id} value={r.id}>{r.label}</option>
              ))}
            </optgroup>
            <optgroup label="Client">
              {roles.filter((r) => r.kind === "client").map((r) => (
                <option key={r.id} value={r.id}>{r.label}</option>
              ))}
            </optgroup>
          </Select>
        </Field>
        <Field label="Account" hint="Leave blank for staff / workspace access.">
          <Select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
            <option value="">No account</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </Select>
        </Field>
        <Button variant="solid" disabled={pending || email.trim().length === 0} onClick={invite}>
          Send invitation
        </Button>
      </div>

      {ok ? <Alert tone="success" title="Invitation created">{ok} The email send is wired separately.</Alert> : null}
      {error ? <Alert tone="danger" title="Something went wrong">{error}</Alert> : null}

      <DataTable
        columns={["Email", "Role", "Account", "Invited by", "Status", ""]}
        rows={invitations.map((inv) =>
          rowCells(
            <span className="hub-cell-strong">{inv.email}</span>,
            <span className="hub-cell-sub">{inv.roleLabel}</span>,
            <span className="hub-cell-sub">{inv.accountName ?? "Workspace"}</span>,
            <span className="hub-cell-sub">{inv.invitedByName ?? "—"}</span>,
            <StatusBadge label={statusLabel(inv.status)} tone={statusTone(inv.status)} />,
            inv.status === "pending" ? (
              <Button variant="ghost" size="sm" disabled={pending} onClick={() => revoke(inv.id)}>
                Revoke
              </Button>
            ) : (
              <span className="hub-cell-sub">—</span>
            ),
          ),
        )}
      />
    </div>
  );
}

// --- Data export (erasure / portability) -----------------------------------

export function DataExportTools({ accounts }: { accounts: AccountOption[] }) {
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function exportData() {
    startTransition(async () => {
      setError(null);
      const res = await exportAccountData(accountId);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  }

  return (
    <div className="admin-block">
      <div className="admin-form-row">
        <Field label="Account">
          <Select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </Select>
        </Field>
        <Button variant="ghost" disabled={pending || !accountId} onClick={exportData}>
          Export JSON
        </Button>
      </div>
      {error ? <Alert tone="danger" title="Export failed">{error}</Alert> : null}
    </div>
  );
}
