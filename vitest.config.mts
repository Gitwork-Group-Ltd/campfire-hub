import path from "node:path";
import { defineConfig } from "vitest/config";

// Unit tests. Database tests have their own config: vitest.db.config.ts.
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
