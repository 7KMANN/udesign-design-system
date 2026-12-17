import fs from "node:fs"
import path from "node:path"
import { expect, it } from "vitest"

it("declares no empty interface, which eslint-config-next 16 refuses (no-empty-object-type, Δ-260)", () => {
  const dir = path.resolve("registry/new-york/ui")
  const empty = fs
    .readdirSync(dir)
    .filter((file) => /\.tsx?$/.test(file))
    .flatMap((file) => [...fs.readFileSync(path.join(dir, file), "utf8").matchAll(/\binterface\s+(\w+)(?:<[^>]*>)?\s+extends\s+[^{]+\{\s*\}/g)].map((m) => `${file}: ${m[1]}`))
  expect(empty).toEqual([])
})
