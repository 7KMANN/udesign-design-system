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

it("a minor adds no required word: ListRowWords.selectAll and BoardWords.instructionsReadOnly are optional (Δ-264, Δ-269)", () => {
  // The type check itself is registry/test-support/minor-words.ts, which typecheck:registry and
  // `tsc --noEmit -p .` read. This holds that file and its two lines in place.
  const check = fs.readFileSync(path.resolve("registry/test-support/minor-words.ts"), "utf8")
  expect(check).toContain('(words: Omit<ListRowWords, "selectAll">): ListRowWords => words')
  expect(check).toContain('(words: Omit<BoardWords, "instructionsReadOnly">): BoardWords => words')
  for (const config of ["tsconfig.json", "registry/tsconfig.json"]) {
    expect(fs.readFileSync(path.resolve(config), "utf8"), config).toMatch(/test-support/)
  }
  const ui = (file: string) => fs.readFileSync(path.resolve("registry/new-york/ui", file), "utf8")
  expect(ui("list-row.tsx")).toMatch(/^\s*selectAll\?: string$/m)
  expect(ui("board-core.ts")).toMatch(/^\s*instructionsReadOnly\?: string$/m)
})
