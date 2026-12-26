import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: [".agent/verification/round-235-*.test.ts"],
    setupFiles: ["./src/test/setup.ts"],
  },
});
