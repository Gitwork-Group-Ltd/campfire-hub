import { describe, expect, it } from "vitest";
import { ACCOUNTS, asUser, transactionPerTest, USERS } from "./rls";

/**
 * Client integrations are admin-only internal plumbing: only an admin
 * (accounts.manage) can read or write them, and a client is fully walled off.
 * Proven against the real database with row-level security on.
 */

transactionPerTest();

describe("client integration visibility", () => {
  it("a client sees no integrations", async () => {
    const { rows } = await asUser(USERS.demoWella, "select account_id from public.client_integrations");
    expect(rows).toEqual([]);
  });

  it("a staff member without accounts.manage sees no integrations", async () => {
    const { rows } = await asUser(USERS.demoStaff, "select account_id from public.client_integrations");
    expect(rows).toEqual([]);
  });

  it("the admin persona sees every client's integrations", async () => {
    const { rows } = await asUser(
      USERS.demoAdmin,
      "select distinct account_id from public.client_integrations order by account_id",
    );
    expect(rows.map((r) => r.account_id)).toEqual([ACCOUNTS.wella, ACCOUNTS.loreal]);
  });
});

describe("only accounts.manage can change a client integration", () => {
  it("a client cannot connect an integration", async () => {
    await expect(
      asUser(
        USERS.demoWella,
        "insert into public.client_integrations (account_id, integration_key, status) values ($1, 'youtube', 'connected')",
        [ACCOUNTS.wella],
      ),
    ).rejects.toThrow(/row-level security/i);
  });

  it("a staff member without accounts.manage cannot connect an integration", async () => {
    await expect(
      asUser(
        USERS.demoStaff,
        "insert into public.client_integrations (account_id, integration_key, status) values ($1, 'slack', 'connected')",
        [ACCOUNTS.one],
      ),
    ).rejects.toThrow(/row-level security/i);
  });

  it("the admin persona can connect an integration", async () => {
    const res = await asUser(
      USERS.demoAdmin,
      "insert into public.client_integrations (account_id, integration_key, status) values ($1, 'youtube', 'connected')",
      [ACCOUNTS.wella],
    );
    expect(res.rowCount).toBe(1);
  });
});
