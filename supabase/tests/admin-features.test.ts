import { describe, expect, it } from "vitest";
import { asAdmin, asUser, transactionPerTest, USERS } from "./rls";

/**
 * Legal documents, API keys, invitations and the data-retention purge.
 */

transactionPerTest();

describe("legal documents", () => {
  it("a client sees no drafts", async () => {
    const { rows } = await asUser(USERS.demoWella, "select count(*)::int as n from public.legal_documents");
    expect(rows[0].n).toBe(0); // all seeded docs are drafts
  });

  it("an admin sees every document, drafts included", async () => {
    const { rows } = await asUser(USERS.demoAdmin, "select count(*)::int as n from public.legal_documents");
    expect(rows[0].n).toBeGreaterThan(0);
  });

  it("once published, a client can read it", async () => {
    await asAdmin("update public.legal_documents set status = 'published' where slug = 'privacy'");
    const { rows } = await asUser(
      USERS.demoWella,
      "select slug from public.legal_documents where status = 'published'",
    );
    expect(rows.map((r) => r.slug)).toContain("privacy");
  });

  it("a client cannot edit a document", async () => {
    await expect(
      asUser(USERS.demoWella, "update public.legal_documents set body = 'hacked' where slug = 'terms'"),
    ).resolves.toMatchObject({ rowCount: 0 }); // RLS hides the row, so nothing updates
    const { rows } = await asAdmin("select body from public.legal_documents where slug = 'terms'");
    expect(rows[0].body).not.toBe("hacked");
  });
});

describe("api keys", () => {
  it("a client sees no API keys", async () => {
    const { rows } = await asUser(USERS.demoWella, "select count(*)::int as n from public.api_keys");
    expect(rows[0].n).toBe(0);
  });

  it("an owner sees the API keys", async () => {
    const { rows } = await asUser(USERS.owner, "select count(*)::int as n from public.api_keys");
    expect(rows[0].n).toBeGreaterThan(0);
  });

  it("a client cannot create an API key", async () => {
    await expect(
      asUser(
        USERS.demoWella,
        "insert into public.api_keys (name, prefix, token_hash) values ('x','cfh_live_x','h')",
      ),
    ).rejects.toThrow(/row-level security/i);
  });
});

describe("invitations", () => {
  it("a client sees no invitations", async () => {
    const { rows } = await asUser(USERS.demoWella, "select count(*)::int as n from public.invitations");
    expect(rows[0].n).toBe(0);
  });

  it("an owner sees invitations", async () => {
    const { rows } = await asUser(USERS.owner, "select count(*)::int as n from public.invitations");
    expect(rows[0].n).toBeGreaterThan(0);
  });

  it("a client cannot create an invitation", async () => {
    await expect(
      asUser(
        USERS.demoWella,
        "insert into public.invitations (email, role_id) values ('x@y.com', 'client_user')",
      ),
    ).rejects.toThrow(/row-level security/i);
  });
});

describe("data retention purge", () => {
  it("authenticated users cannot run it", async () => {
    await expect(asUser(USERS.owner, "select public.purge_archived()")).rejects.toThrow(/permission denied/i);
  });

  it("deletes an account archived past the window", async () => {
    const id = "00000000-0000-4000-b000-00000000ffff";
    await asAdmin(
      "insert into public.accounts (id, name, is_demo, archived_at) values ($1, 'Purge me', true, now() - interval '60 days')",
      [id],
    );
    const { rows } = await asAdmin("select * from public.purge_archived(interval '30 days')");
    expect(rows[0].accounts_deleted).toBeGreaterThanOrEqual(1);
    const check = await asAdmin("select count(*)::int as n from public.accounts where id = $1", [id]);
    expect(check.rows[0].n).toBe(0);
  });

  it("keeps an account archived within the window", async () => {
    const id = "00000000-0000-4000-b000-00000000fffe";
    await asAdmin(
      "insert into public.accounts (id, name, is_demo, archived_at) values ($1, 'Keep me', true, now() - interval '5 days')",
      [id],
    );
    await asAdmin("select public.purge_archived(interval '30 days')");
    const check = await asAdmin("select count(*)::int as n from public.accounts where id = $1", [id]);
    expect(check.rows[0].n).toBe(1);
  });
});
