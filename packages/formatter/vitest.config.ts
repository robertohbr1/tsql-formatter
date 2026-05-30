import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    // Run each test file in isolation for independence (F.I.R.S.T)
    pool: "forks",
  },
});
