import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["tests/**/*.test.ts"],
    testTimeout: 25000,
    hookTimeout: 25000,
  },
  resolve: {
    alias: {
      "@sharrifna/shared": path.resolve(__dirname, "./packages/shared/src"),
      "@sharrifna/auth": path.resolve(__dirname, "./packages/auth/src"),
      "@sharrifna/database": path.resolve(__dirname, "./packages/database/src"),
      "@sharrifna/ui": path.resolve(__dirname, "./packages/ui/src"),
    },
  },
});
