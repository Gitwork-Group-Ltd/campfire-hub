import { Client } from "pg";

const DATABASE_URL = process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

/**
 * Fail fast with a clear message if the local database is not running, rather
 * than letting every test time out.
 */
export default async function setup() {
  const client = new Client({ connectionString: DATABASE_URL });
  try {
    await client.connect();
    await client.query("select 1");
  } catch {
    throw new Error(
      "Database tests need the local Supabase database. Run `npx supabase start`, then `npm run test:db`.",
    );
  } finally {
    await client.end();
  }
}
