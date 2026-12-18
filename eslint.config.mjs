// The registry lint (Δ-285): the rules a Next.js product's eslint-config-next 16 runs on its copies
// of these files, kept here so the copies arrive clean. React Hooks' recommended-latest set holds the
// React Compiler rules; typescript-eslint's recommended set is what eslint-config-next/typescript
// extends, with its two rules lowered to warnings as it lowers them. Run it with npm run lint:registry.
import { defineConfig } from "eslint/config"
import reactHooks from "eslint-plugin-react-hooks"
import tseslint from "typescript-eslint"

export default defineConfig([
  {
    name: "udesign/registry",
    files: ["registry/**/*.{ts,tsx}"],
    extends: [tseslint.configs.recommended, reactHooks.configs.flat["recommended-latest"]],
    rules: {
      "@typescript-eslint/no-unused-vars": "warn",
      "@typescript-eslint/no-unused-expressions": "warn",
    },
  },
])
