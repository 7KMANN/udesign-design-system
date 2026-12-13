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
    include: ["tests/components/**/*.test.{ts,tsx}", "tests/workbench/**/*.test.ts"],
    setupFiles: ["tests/components/setup.ts"],
    // A whole screen under axe, the first test of a file on a cold run, passed 5s on a loaded machine
    // (wave 2 slice 3: 16 files in parallel, right after a build); 20s keeps a real hang visible.
    testTimeout: 20_000,
  },
})
