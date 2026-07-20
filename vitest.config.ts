import { defineConfig } from "vitest/config";

// Deliberately separate from vite.config.ts: the tests only exercise the
// pure-TypeScript src/lib/rbac engine, so this avoids pulling in the app's
// TanStack Start / nitro plugins for a plain unit-test run.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
  },
});
