import { describe, expect, it } from "vitest";
import { ACCOUNTS, asAdmin, asUser, transactionPerTest, USERS } from "./rls";

/**
 * The rule the whole build rests on: a client user can only ever see their own
 * accounts and their own data, checked against the real database with
 * row-level security on. The app code could have a bug and this would still hold.
 */

transactionPerTest();

describe("a client user cannot see another client's data", () => {
  it("sees only their own account in the accounts table", async () => {
    const { rows } = await asUser(USERS.clientOne, "select id, name from public.accounts order by name");
    expect(rows.map((r) => r.id)).toEqual([ACCOUNTS.one]);
    expect(rows.map((r) => r.name)).toEqual(["Test Client One"]);
  });

  it("cannot read another client's account even by naming its id", async () => {
    const { rows } = await asUser(USERS.clientOne, "select id from public.accounts where id = $1", [ACCOUNTS.two]);
    expect(rows).toEqual([]);
  });

  it("cannot read another account's membership rows", async () => {
    const { rows } = await asUser(USERS.clientOne, "select account_id, user_id from public.account_members");
    expect(rows.every((r) => r.account_id === ACCOUNTS.one)).toBe(true);
    expect(rows.map((r) => r.user_id)).not.toContain(USERS.clientTwo);
  });

  it("cannot see a profile from another account", async () => {
    const { rows } = await asUser(USERS.clientOne, "select email from public.profiles where id = $1", [USERS.clientTwo]);
    expect(rows).toEqual([]);
  });

  it("my_access reports only their own account and no staff-only power", async () => {
    const { rows } = await asUser(USERS.clientOne, "select public.my_access() as a");
    const access = rows[0].a;
    expect(access.kind).toBe("client");
    expect(access.account_ids).toEqual([ACCOUNTS.one]);
    expect(access.see_all_accounts).toBe(false);
    expect(access.permissions).not.toContain("accounts.seeAll");
  });

  it("cannot write another client's account", async () => {
    const { rows } = await asUser(
      USERS.clientOne,
      "update public.accounts set name = 'hacked' where id = $1 returning id",
      [ACCOUNTS.two],
    );
    expect(rows).toEqual([]); // RLS hides the row, so nothing is updated.
    const check = await asAdmin("select name from public.accounts where id = $1", [ACCOUNTS.two]);
    expect(check.rows[0].name).toBe("Test Client Two");
  });

  it("cannot add itself to another account", async () => {
    await expect(
      asUser(USERS.clientOne, "insert into public.account_members (account_id, user_id) values ($1, $2)", [
        ACCOUNTS.two,
        USERS.clientOne,
      ]),
    ).rejects.toThrow(/row-level security/i);
  });

  it("the Wella client persona sees only its own account", async () => {
    const { rows } = await asUser(USERS.demoWella, "select id, is_demo from public.accounts");
    expect(rows).toEqual([{ id: ACCOUNTS.wella, is_demo: true }]);
  });
});

describe("staff scope", () => {
  it("an account manager without see-all sees only assigned accounts", async () => {
    // Amir manages Test Client One and is the lead on L'Oréal, and nothing else.
    const { rows } = await asUser(USERS.accountManager, "select id from public.accounts order by id");
    expect(rows.map((r) => r.id)).toEqual([ACCOUNTS.one, ACCOUNTS.loreal]);
  });

  it("the owner sees every account, demo included", async () => {
    const { rows } = await asUser(USERS.owner, "select count(*)::int as n from public.accounts");
    expect(rows[0].n).toBe(4);
  });

  it("the admin demo persona (see-all) sees every account", async () => {
    const { rows } = await asUser(USERS.demoAdmin, "select count(*)::int as n from public.accounts");
    expect(rows[0].n).toBe(4);
  });

  it("the staff demo persona sees only Wella One", async () => {
    const { rows } = await asUser(USERS.demoStaff, "select id from public.accounts order by id");
    expect(rows.map((r) => r.id)).toEqual([ACCOUNTS.wella]);
  });
});

describe("archiving ends access at once", () => {
  it("an archived client sees nothing", async () => {
    await asAdmin("update public.profiles set archived_at = now() where id = $1", [USERS.clientOne]);
    const { rows } = await asUser(USERS.clientOne, "select public.my_access() as a");
    expect(rows[0].a).toBeNull();
    const accounts = await asUser(USERS.clientOne, "select id from public.accounts");
    expect(accounts.rows).toEqual([]);
  });
});
