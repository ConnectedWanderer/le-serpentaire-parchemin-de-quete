import { svelte } from "@sveltejs/vite-plugin-svelte";
import { svelteTesting } from "@testing-library/svelte/vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [svelte(), svelteTesting()],
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/lib/domain/**/*.ts"],
      exclude: ["src/lib/domain/**/index.ts", "src/lib/domain/**/*.test.ts"],
      thresholds: {
        "src/lib/domain/**": {
          branches: 90,
        },
      },
    },
  },
});
