import path from "node:path"
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^@\/components\/ui\/(.*)$/,
        replacement: path.resolve(__dirname, "registry/new-york/ui/$1"),
      },
      {
        find: "@/lib/utils",
        replacement: path.resolve(__dirname, "registry/test-support/utils.ts"),
      },
    ],
  },
  test: {
    environment: "jsdom",
    // tests/workbench: the showcase workbench's own logic (the forced-state engine).
    include: ["tests/components/**/*.test.tsx", "tests/workbench/**/*.test.ts"],
    setupFiles: ["tests/components/setup.ts"],
  },
})
