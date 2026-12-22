import { describe, expect, it } from "vitest";
import { ACCOUNTS, asUser, transactionPerTest, USERS } from "./rls";

/**
 * The white-label config is subject to the same rules as everything else: a
 * client sees only their own, and only an admin (accounts.manage) can change it.
 * Proven against the real database with row-level security on.
 */

transactionPerTest();

describe("client config visibility", () => {
  it("a client sees only their own config", async () => {
    const { rows } = await asUser(USERS.demoWella, "select account_id from public.client_configs");
    expect(rows.map((r) => r.account_id)).toEqual([ACCOUNTS.wella]);
  });

  it("a client cannot read another client's config by naming its id", async () => {
    const { rows } = await asUser(USERS.demoWella, "select account_id from public.client_configs where account_id = $1", [
      ACCOUNTS.loreal,
    ]);
    expect(rows).toEqual([]);
  });

  it("the admin persona sees every client's config", async () => {
    const { rows } = await asUser(USERS.demoAdmin, "select account_id from public.client_configs order by account_id");
    expect(rows.map((r) => r.account_id)).toEqual([ACCOUNTS.wella, ACCOUNTS.loreal]);
  });

  it("surfaces the viewer's own config through my_access", async () => {
    const { rows } = await asUser(USERS.demoWella, "select public.my_access() -> 'client_config' ->> 'display_name' as name");
    expect(rows[0].name).toBe("Wella One");
  });
});

describe("only accounts.manage can change a client config", () => {
  it("a client cannot change their own config", async () => {
    const res = await asUser(
      USERS.demoWella,
      "update public.client_configs set features = '{}' where account_id = $1",
      [ACCOUNTS.wella],
    );
    // RLS hides the row from the update; nothing changes and nothing throws.
    expect(res.rowCount).toBe(0);
  });

  it("a staff member without accounts.manage cannot change a config", async () => {
    const res = await asUser(
      USERS.demoStaff,
      "update public.client_configs set features = '{}' where account_id = $1",
      [ACCOUNTS.wella],
    );
    expect(res.rowCount).toBe(0);
  });

  it("a staff member without accounts.manage cannot create a config", async () => {
    await expect(
      asUser(
        USERS.demoStaff,
        "insert into public.client_configs (account_id, display_name, workspace_label) values ($1, 'x', 'x')",
        [ACCOUNTS.one],
      ),
    ).rejects.toThrow(/row-level security/i);
  });

  it("the admin persona can change a config", async () => {
    const res = await asUser(
      USERS.demoAdmin,
      "update public.client_configs set features = array['home'] where account_id = $1",
      [ACCOUNTS.wella],
    );
    expect(res.rowCount).toBe(1);
  });
});

describe("per-client feature labels", () => {
  it("an admin's relabel reaches the client through my_access", async () => {
    const relabel = await asUser(
      USERS.demoAdmin,
      "update public.client_configs set nav_labels = $2 where account_id = $1",
      [ACCOUNTS.wella, JSON.stringify({ campaigns: "Activations" })],
    );
    expect(relabel.rowCount).toBe(1);

    const { rows } = await asUser(
      USERS.demoWella,
      "select public.my_access() -> 'client_config' -> 'nav_labels' ->> 'campaigns' as label",
    );
    expect(rows[0].label).toBe("Activations");
  });

  it("a client cannot relabel their own config", async () => {
    const res = await asUser(
      USERS.demoWella,
      "update public.client_configs set nav_labels = $2 where account_id = $1",
      [ACCOUNTS.wella, JSON.stringify({ campaigns: "Hacked" })],
    );
    expect(res.rowCount).toBe(0);
  });
});
