import fs from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"
import type { AddressInfo } from "node:net"
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest"

import { answersLocation, approvalsMiddleware, writeAtomic, type ApprovalsMode } from "../../showcase/src/approvals/server"

// The approval tool's server (ECH-527): the routes vite.config.ts adds under /approvals/, run here on a
// plain Node server over temporary folders, never the repository's approvals/.

const SET = {
  id: "demo",
  title: "Demo",
  created: "2026-12-15",
  groups: [{ id: "g", title: "Group" }],
  items: [
    { id: "c1", group: "g", kind: "change", title: "A change", what: "It changed.", page: "?page=ops-queue&design=operations" },
    {
      id: "q1",
      group: "g",
      kind: "question",
      title: "Which?",
      what: "Pick one.",
      page: "?component=button",
      options: [
        { value: "a", label: "A", recommended: true },
        { value: "b", label: "B" },
      ],
    },
  ],
}

let root: string
let setsDir: string
let answersDir: string
let env: string | undefined
const servers: http.Server[] = []

async function serve(mode: ApprovalsMode): Promise<string> {
  const middleware = approvalsMiddleware({ setsDir, mode, answersDirEnv: () => env })
  const server = http.createServer((req, res) =>
    middleware(req, res, () => {
      res.statusCode = 599
      res.end("passed on")
    }),
  )
  servers.push(server)
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`
}

/** The status of a GET sent exactly as written, dots and all. */
const rawStatus = (base: string, rawPath: string) =>
  new Promise<number>((resolve, reject) => {
    const { hostname, port } = new URL(base)
    http.get({ hostname, port, path: rawPath }, (res) => {
      res.resume()
      resolve(res.statusCode ?? 0)
    }).on("error", reject)
  })

const post = (url: string, body: unknown) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })

beforeAll(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "ud-approvals-server-"))
})

afterAll(() => fs.rmSync(root, { recursive: true, force: true }))

afterEach(async () => {
  await Promise.all(servers.splice(0).map((server) => new Promise((resolve) => server.close(resolve))))
  env = undefined
})

function fresh() {
  const dir = fs.mkdtempSync(path.join(root, "case-"))
  setsDir = path.join(dir, "approvals")
  answersDir = path.join(dir, "answers")
  fs.mkdirSync(path.join(setsDir, "demo"), { recursive: true })
  fs.writeFileSync(path.join(setsDir, "demo.json"), JSON.stringify(SET))
  fs.writeFileSync(path.join(setsDir, "demo", "before.png"), Buffer.from([0x89, 0x50, 0x4e, 0x47]))
  fs.writeFileSync(path.join(setsDir, "broken.json"), "{ not json")
}

describe("where answers go", () => {
  it("the dev server writes into approvals/, or UD_APPROVALS_DIR when set", () => {
    expect(answersLocation("dev", "/repo/approvals", undefined)).toEqual({ read: "/repo/approvals", write: "/repo/approvals" })
    expect(answersLocation("dev", "/repo/approvals", "/tmp/x")).toEqual({ read: path.resolve("/tmp/x"), write: path.resolve("/tmp/x") })
  })

  it("vite preview writes only when UD_APPROVALS_DIR is set", () => {
    expect(answersLocation("preview", "/repo/approvals", undefined)).toEqual({ read: "/repo/approvals", write: null })
    expect(answersLocation("preview", "/repo/approvals", "  ")).toEqual({ read: "/repo/approvals", write: null })
    expect(answersLocation("preview", "/repo/approvals", "/tmp/x").write).toBe(path.resolve("/tmp/x"))
  })
})

describe("the routes", () => {
  it("lists the sets with their counts, and says what is wrong with a broken one", async () => {
    fresh()
    const base = await serve("dev")
    const list = await (await fetch(`${base}/approvals/`)).json()
    expect(list).toEqual(
      expect.arrayContaining([
        { id: "demo", title: "Demo", created: "2026-12-15", total: 2, answered: 0 },
        expect.objectContaining({ id: "broken", problems: [expect.stringMatching(/broken\.json is not valid JSON/)] }),
      ]),
    )
  })

  it("serves a set, its empty answers, and its pictures; passes anything else on", async () => {
    fresh()
    const base = await serve("dev")
    expect((await (await fetch(`${base}/approvals/demo.json`)).json()).title).toBe("Demo")
    expect(await (await fetch(`${base}/approvals/demo.answers.json`)).json()).toEqual({ id: "demo", answers: {} })
    const picture = await fetch(`${base}/approvals/demo/before.png`)
    expect(picture.status).toBe(200)
    expect(picture.headers.get("content-type")).toBe("image/png")
    // A path that climbs out of approvals/: fetch would tidy the dots away, so it goes raw.
    fs.writeFileSync(path.join(setsDir, "..", "secret.png"), "secret")
    expect(await rawStatus(base, "/approvals/demo/..%2f..%2fsecret.png")).toBe(404)
    expect((await fetch(`${base}/approvals/nope.json`)).status).toBe(404)
    expect((await fetch(`${base}/src/main.tsx`)).status).toBe(599)
  })

  it("the dev server saves an answer into approvals/ and returns the file", async () => {
    fresh()
    const base = await serve("dev")
    const response = await post(`${base}/approvals/demo/answer`, { itemId: "q1", verdict: "approved", option: "a" })
    expect(response.status).toBe(200)
    const file = await response.json()
    expect(file.answers.q1).toMatchObject({ verdict: "approved", option: "a" })
    const saved = JSON.parse(fs.readFileSync(path.join(setsDir, "demo.answers.json"), "utf8"))
    expect(saved).toEqual(file)
    expect(fs.readdirSync(setsDir).filter((name) => name.endsWith(".tmp"))).toEqual([])
    expect((await (await fetch(`${base}/approvals/`)).json()).find((set: { id: string }) => set.id === "demo").answered).toBe(1)
  })

  it("with UD_APPROVALS_DIR set, saves there and leaves approvals/ alone", async () => {
    fresh()
    env = answersDir
    const base = await serve("dev")
    expect((await post(`${base}/approvals/demo/answer`, { itemId: "c1", verdict: "later" })).status).toBe(200)
    expect(fs.existsSync(path.join(answersDir, "demo.answers.json"))).toBe(true)
    expect(fs.existsSync(path.join(setsDir, "demo.answers.json"))).toBe(false)
  })

  it("vite preview refuses to save without UD_APPROVALS_DIR, and saves with it", async () => {
    fresh()
    const base = await serve("preview")
    const refused = await post(`${base}/approvals/demo/answer`, { itemId: "c1", verdict: "approved" })
    expect(refused.status).toBe(403)
    expect((await refused.json()).error).toMatch(/UD_APPROVALS_DIR/)
    expect(fs.existsSync(path.join(setsDir, "demo.answers.json"))).toBe(false)
    env = answersDir
    expect((await post(`${base}/approvals/demo/answer`, { itemId: "c1", verdict: "approved" })).status).toBe(200)
    expect(fs.existsSync(path.join(answersDir, "demo.answers.json"))).toBe(true)
  })

  it("refuses an unknown item, an unknown option, a broken set, bad JSON, and a GET to a write", async () => {
    fresh()
    const base = await serve("dev")
    const unknownItem = await post(`${base}/approvals/demo/answer`, { itemId: "zz", verdict: "approved" })
    expect(unknownItem.status).toBe(400)
    expect((await unknownItem.json()).error).toBe('No item "zz" in demo.')
    const unknownOption = await post(`${base}/approvals/demo/answer`, { itemId: "q1", verdict: "approved", option: "c" })
    expect((await unknownOption.json()).error).toBe('"c" is not an option of q1 (a, b).')
    expect((await post(`${base}/approvals/broken/answer`, { itemId: "c1", verdict: "approved" })).status).toBe(422)
    expect((await post(`${base}/approvals/missing/answer`, { itemId: "c1", verdict: "approved" })).status).toBe(404)
    const notJson = await fetch(`${base}/approvals/demo/answer`, { method: "POST", body: "{" })
    expect(notJson.status).toBe(400)
    expect((await fetch(`${base}/approvals/demo/answer`)).status).toBe(405)
    expect(fs.existsSync(path.join(setsDir, "demo.answers.json"))).toBe(false)
  })

  it("answer-many saves all or none", async () => {
    fresh()
    const base = await serve("dev")
    const refused = await post(`${base}/approvals/demo/answer-many`, { answers: [{ itemId: "c1", verdict: "approved" }, { itemId: "zz", verdict: "approved" }] })
    expect(refused.status).toBe(400)
    expect(fs.existsSync(path.join(setsDir, "demo.answers.json"))).toBe(false)
    const saved = await post(`${base}/approvals/demo/answer-many`, { answers: [{ itemId: "c1", verdict: "approved" }, { itemId: "q1", verdict: "approved", option: "a" }] })
    expect(Object.keys((await saved.json()).answers)).toEqual(["c1", "q1"])
  })

  it("loses no answer when two arrive at once", async () => {
    fresh()
    const base = await serve("dev")
    await Promise.all([post(`${base}/approvals/demo/answer`, { itemId: "c1", verdict: "approved" }), post(`${base}/approvals/demo/answer`, { itemId: "q1", verdict: "later" })])
    const saved = JSON.parse(fs.readFileSync(path.join(setsDir, "demo.answers.json"), "utf8"))
    expect(Object.keys(saved.answers).sort()).toEqual(["c1", "q1"])
  })
})

describe("writeAtomic", () => {
  it("replaces the file whole and leaves no temporary file", async () => {
    const dir = fs.mkdtempSync(path.join(root, "atomic-"))
    const file = path.join(dir, "x.answers.json")
    fs.writeFileSync(file, "old")
    await writeAtomic(file, "new")
    expect(fs.readFileSync(file, "utf8")).toBe("new")
    expect(fs.readdirSync(dir)).toEqual(["x.answers.json"])
  })
})
