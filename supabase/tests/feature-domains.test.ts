import { describe, expect, it } from "vitest";
import { asUser, transactionPerTest, USERS, ACCOUNTS } from "./rls";

/**
 * Isolation for the feature-domain tables (delivery, campaigns, calendar,
 * reports, approvals, invoices, scope, contacts, audit log).
 *
 * The assertions are structural, not hard-coded counts: a client sees some of
 * their own rows and exactly none of another client's. That proves isolation
 * and cannot drift when the seed gains or loses a row.
 */

transactionPerTest();

// Every account-scoped table the Wella client admin is allowed to read.
const CLIENT_TABLES = [
  "brands",
  "deliverables",
  "campaigns",
  "content_posts",
  "reports",
  "approvals",
  "invoices",
  "scope_lines",
  "client_contacts",
];

describe("feature-domain isolation", () => {
  for (const table of CLIENT_TABLES) {
    it(`the Wella client sees only their own rows in ${table}`, async () => {
      const mine = await asUser(
        USERS.demoWella,
        `select count(*)::int as n from public.${table} where account_id = $1`,
        [ACCOUNTS.wella],
      );
      const theirs = await asUser(
        USERS.demoWella,
        `select count(*)::int as n from public.${table} where account_id = $1`,
        [ACCOUNTS.loreal],
      );
      const all = await asUser(USERS.demoWella, `select count(*)::int as n from public.${table}`);

      expect(mine.rows[0].n).toBeGreaterThan(0); // sees their own rows
      expect(theirs.rows[0].n).toBe(0); // never another client's, even named
      expect(all.rows[0].n).toBe(mine.rows[0].n); // and nothing beyond their own
    });
  }

  it("the Wella client cannot read the audit log at all", async () => {
    const { rows } = await asUser(USERS.demoWella, "select count(*)::int as n from public.audit_log");
    expect(rows[0].n).toBe(0);
  });

  it("an admin reads an account's audit log", async () => {
    const { rows } = await asUser(
      USERS.demoAdmin,
      "select count(*)::int as n from public.audit_log where account_id = $1",
      [ACCOUNTS.wella],
    );
    expect(rows[0].n).toBeGreaterThan(0);
  });
});

describe("feature-domain writes stay in scope", () => {
  it("staff can add a deliverable to their own account", async () => {
    await expect(
      asUser(
        USERS.demoStaff,
        "insert into public.deliverables (account_id, title) values ($1, 'New brief')",
        [ACCOUNTS.wella],
      ),
    ).resolves.toBeDefined();
  });

  it("staff cannot add a deliverable to another account", async () => {
    await expect(
      asUser(
        USERS.demoStaff,
        "insert into public.deliverables (account_id, title) values ($1, 'Sneaky')",
        [ACCOUNTS.loreal],
      ),
    ).rejects.toThrow(/row-level security/i);
  });

  it("a client cannot add a deliverable at all (no delivery.edit)", async () => {
    await expect(
      asUser(
        USERS.demoWella,
        "insert into public.deliverables (account_id, title) values ($1, 'Client tries')",
        [ACCOUNTS.wella],
      ),
    ).rejects.toThrow(/row-level security/i);
  });

  it("log_event stamps the real caller and respects account scope", async () => {
    await asUser(USERS.demoStaff, "select public.log_event($1, 'test.event', 'target')", [ACCOUNTS.wella]);
    const { rows } = await asUser(
      USERS.demoAdmin,
      "select actor_email, action from public.audit_log where account_id = $1 and action = 'test.event'",
      [ACCOUNTS.wella],
    );
    expect(rows[0]?.actor_email).toBe("demo-staff@example.com");
  });

  it("log_event refuses an account out of scope", async () => {
    await expect(
      asUser(USERS.demoStaff, "select public.log_event($1, 'test.event')", [ACCOUNTS.loreal]),
    ).rejects.toThrow(/out of scope/i);
  });
});
