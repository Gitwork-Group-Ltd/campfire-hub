import path from "node:path";
import { defineConfig } from "vitest/config";

// Database tests: run against the local Supabase Postgres (npx supabase start).
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    include: ["supabase/tests/**/*.test.ts"],
    environment: "node",
    // One connection, one test at a time: each test runs in a transaction that is rolled back.
    fileParallelism: false,
    globalSetup: ["supabase/tests/global-setup.ts"],
  },
});
