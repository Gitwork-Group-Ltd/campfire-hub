import { afterAll, beforeEach } from "vitest";
import { Client } from "pg";

const DATABASE_URL = process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

/**
 * Helpers for testing row-level security as a specific user. Each test runs
 * inside a transaction that is rolled back, so the seeded data is never changed.
 */
const client = new Client({ connectionString: DATABASE_URL });
let connected = false;

async function ensureConnected() {
  if (!connected) {
    await client.connect();
    connected = true;
  }
}

export function transactionPerTest() {
  beforeEach(async () => {
    await ensureConnected();
    await client.query("begin");
    return async () => {
      await client.query("rollback");
    };
  });
}

afterAll(async () => {
  if (connected) await client.end();
});

/** Run a query as the signed-in person with this auth user id. */
export async function asUser(userId: string, sql: string, params: unknown[] = []) {
  await client.query("set local role authenticated");
  await client.query("select set_config('request.jwt.claims', $1, true)", [
    JSON.stringify({ sub: userId, role: "authenticated" }),
  ]);
  const result = await client.query(sql, params);
  await client.query("reset role");
  return result;
}

/** Run a query with full rights (service role), for setup inside a test. */
export async function asAdmin(sql: string, params: unknown[] = []) {
  await client.query("reset role");
  return client.query(sql, params);
}

export const USERS = {
  owner: "00000000-0000-4000-a000-000000000001",
  accountManager: "00000000-0000-4000-a000-000000000002",
  clientOne: "00000000-0000-4000-a000-000000000003",
  clientTwo: "00000000-0000-4000-a000-000000000004",
  demoAdmin: "00000000-0000-4000-a000-0000000000d1",
  demoStaff: "00000000-0000-4000-a000-0000000000d2",
  demoWella: "00000000-0000-4000-a000-0000000000d3",
};

export const ACCOUNTS = {
  one: "00000000-0000-4000-b000-000000000001",
  two: "00000000-0000-4000-b000-000000000002",
  wella: "00000000-0000-4000-b000-0000000000d1",
  loreal: "00000000-0000-4000-b000-0000000000d2",
};
