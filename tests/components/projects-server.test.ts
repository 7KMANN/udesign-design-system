// @vitest-environment node
import fs from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"
import zlib from "node:zlib"
import type { AddressInfo } from "node:net"
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest"

import { listProjects, projectsMiddleware, resolveShot } from "../../showcase/src/projects/server"
import { cropPngTop, pngSize } from "../../showcase/src/projects/png"

// The projects gallery's server (ECH-580): the routes vite.config.ts adds under /projects/, run here on
// a plain Node server over temporary folders, never the repository's projects/ or the real screenshots.

let root: string
let manifestsDir: string
let shotsDir: string
let outside: string
const servers: http.Server[] = []

/** A PNG whose every row has its own grey, so a cut can be checked row by row. */
function png(width: number, height: number, interlace = 0): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const length = Buffer.alloc(4)
    length.writeUInt32BE(data.length, 0)
    const body = Buffer.concat([Buffer.from(type, "ascii"), data])
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(zlib.crc32(body) >>> 0, 0)
    return Buffer.concat([length, body, crc])
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 0
  header[12] = interlace
  const rows = Buffer.alloc((width + 1) * height)
  for (let row = 0; row < height; row++) rows.fill(row % 256, row * (width + 1) + 1, (row + 1) * (width + 1))
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("tEXt", Buffer.from("Comment\0after the header")),
    chunk("IDAT", zlib.deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ])
}

/** The rows of a grey PNG, inflated. */
function greyRows(file: Buffer): number[] {
  const size = pngSize(file)!
  let at = 8
  const data: Buffer[] = []
  while (at < file.length) {
    const length = file.readUInt32BE(at)
    if (file.toString("ascii", at + 4, at + 8) === "IDAT") data.push(file.subarray(at + 8, at + 8 + length))
    at += 12 + length
  }
  const raw = zlib.inflateSync(Buffer.concat(data))
  return Array.from({ length: size.height }, (_, row) => raw[row * (size.width + 1) + 1])
}

const MANIFEST = {
  id: "demo",
  name: "Demo",
  what: "A demo product.",
  version: "v5.0.0",
  updated: "2026-12-17",
  compare: "before-after",
  order: 2,
  looks: [
    { id: "before", label: "Before" },
    { id: "after", label: "v5.0.0" },
  ],
  screens: [
    {
      id: "home",
      title: "Home",
      shots: [
        { look: "before", width: 1280, theme: "light", src: "demo/before-home-1280.png", w: 40, h: 25 },
        { look: "after", width: 1280, theme: "light", src: "demo/after-home-1280.png", w: 40, h: 600 },
      ],
    },
  ],
}

async function serve(): Promise<string> {
  const middleware = projectsMiddleware({ manifestsDir: () => manifestsDir, shotsDir: () => shotsDir })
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

/** A GET sent exactly as written, dots and all: fetch would tidy "..". */
const raw = (base: string, rawPath: string, headers: Record<string, string> = {}) =>
  new Promise<{ status: number; body: Buffer; headers: http.IncomingHttpHeaders }>((resolve, reject) => {
    const { hostname, port } = new URL(base)
    http
      .get({ hostname, port, path: rawPath, headers }, (res) => {
        const chunks: Buffer[] = []
        res.on("data", (chunk: Buffer) => chunks.push(chunk))
        res.on("end", () => resolve({ status: res.statusCode ?? 0, body: Buffer.concat(chunks), headers: res.headers }))
      })
      .on("error", reject)
  })

beforeAll(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "ud-projects-server-"))
  manifestsDir = path.join(root, "projects")
  shotsDir = path.join(root, "shots")
  outside = path.join(root, "outside")
  fs.mkdirSync(path.join(shotsDir, "demo"), { recursive: true })
  fs.mkdirSync(manifestsDir)
  fs.mkdirSync(outside)
  fs.writeFileSync(path.join(manifestsDir, "demo.json"), JSON.stringify(MANIFEST))
  fs.writeFileSync(path.join(manifestsDir, "broken.json"), "{ not json")
  fs.writeFileSync(path.join(manifestsDir, "first.json"), JSON.stringify({ ...MANIFEST, id: "first", name: "First", order: 1 }))
  fs.writeFileSync(path.join(shotsDir, "demo", "before-home-1280.png"), png(40, 25))
  fs.writeFileSync(path.join(shotsDir, "demo", "after-home-1280.png"), png(40, 600))
  fs.writeFileSync(path.join(shotsDir, "demo", "notes.txt"), "not a picture")
  fs.writeFileSync(path.join(shotsDir, "demo", "fake.png"), "not a png at all")
  fs.writeFileSync(path.join(outside, "secret.png"), png(4, 4))
  fs.writeFileSync(path.join(root, "secret.png"), png(4, 4))
})

afterAll(() => fs.rmSync(root, { recursive: true, force: true }))

afterEach(async () => {
  await Promise.all(servers.splice(0).map((server) => new Promise((resolve) => server.close(resolve))))
})

describe("GET /projects/", () => {
  it("lists every manifest in order, each with its problems, and says where the screenshots are", async () => {
    const base = await serve()
    const response = await fetch(`${base}/projects/`)
    expect(response.status).toBe(200)
    const list = await response.json()
    expect(list.root).toBe(shotsDir)
    expect(list.rootFound).toBe(true)
    expect(list.projects.map((entry: { id: string }) => entry.id)).toEqual(["first", "demo", "broken"])
    expect(list.projects[1]).toMatchObject({ id: "demo", name: "Demo", screens: 1, looks: ["Before", "v5.0.0"], cover: { src: "demo/after-home-1280.png" } })
    expect(list.projects[2].problems[0]).toMatch(/^broken\.json is not valid JSON/)
  })

  it("names a file whose id is not its name", () => {
    fs.writeFileSync(path.join(manifestsDir, "renamed.json"), JSON.stringify(MANIFEST))
    try {
      const entry = listProjects({ manifestsDir: () => manifestsDir, shotsDir: () => shotsDir }).projects.find((item) => item.id === "renamed")
      expect(entry?.problems).toEqual(['The id "demo" must match the file name, renamed.json.'])
    } finally {
      fs.rmSync(path.join(manifestsDir, "renamed.json"))
    }
  })

  it("says when the screenshots folder is not there", () => {
    const list = listProjects({ manifestsDir: () => manifestsDir, shotsDir: () => path.join(root, "nowhere") })
    expect(list.rootFound).toBe(false)
    expect(list.projects).toHaveLength(3)
  })
})

describe("GET /projects/<id>.json", () => {
  it("sends the manifest as written", async () => {
    const base = await serve()
    expect(await (await fetch(`${base}/projects/demo.json`)).json()).toEqual(MANIFEST)
  })

  it("refuses an id that is not one, and a project that does not exist", async () => {
    const base = await serve()
    expect((await raw(base, "/projects/..%2Fpackage.json")).status).toBe(404)
    expect((await fetch(`${base}/projects/Demo.json`)).status).toBe(404)
    expect(await (await fetch(`${base}/projects/missing.json`)).json()).toEqual({ error: "No project missing.json." })
  })

  it("takes GET only, and leaves every other address to the next handler", async () => {
    const base = await serve()
    expect((await fetch(`${base}/projects/demo.json`, { method: "POST" })).status).toBe(405)
    expect((await fetch(`${base}/projectsx`)).status).toBe(599)
    expect((await fetch(`${base}/?projects=demo`)).status).toBe(599)
  })
})

describe("GET /projects/shots/<path>", () => {
  it("sends a screenshot from the folder, with a tag the browser can ask again with", async () => {
    const base = await serve()
    const first = await raw(base, "/projects/shots/demo/before-home-1280.png")
    expect(first.status).toBe(200)
    expect(first.headers["content-type"]).toBe("image/png")
    expect(first.body.equals(fs.readFileSync(path.join(shotsDir, "demo", "before-home-1280.png")))).toBe(true)
    const again = await raw(base, "/projects/shots/demo/before-home-1280.png", { "If-None-Match": String(first.headers.etag) })
    expect(again.status).toBe(304)
  })

  it("refuses every path outside the folder", async () => {
    const base = await serve()
    const refused = [
      "/projects/shots/../secret.png",
      "/projects/shots/..%2Fsecret.png",
      "/projects/shots/demo/..%2F..%2Fsecret.png",
      "/projects/shots/%2E%2E/outside/secret.png",
      "/projects/shots/..%5Csecret.png",
      `/projects/shots/${encodeURIComponent(path.join(outside, "secret.png"))}`,
      "/projects/shots/C:%2FWindows%2Fwin.png",
      "/projects/shots/%2Fetc%2Fshot.png",
      "/projects/shots/demo//before-home-1280.png",
      "/projects/shots/demo/notes.txt",
      "/projects/shots/demo%00/before-home-1280.png",
    ]
    for (const address of refused) {
      const response = await raw(base, address)
      expect(response.status, address).toBe(400)
      expect(response.body.toString()).toMatch(/is not a picture's path inside the screenshots folder/)
    }
    expect((await raw(base, "/projects/shots/demo/missing.png")).status).toBe(404)
  })

  it("refuses a link inside the folder that leads out of it", async () => {
    const link = path.join(shotsDir, "escape")
    try {
      fs.symlinkSync(outside, link, "junction")
    } catch {
      return // this machine may not create links; the check below is then moot
    }
    try {
      expect(resolveShot(shotsDir, "escape/secret.png")).toBeNull()
      const base = await serve()
      expect((await raw(base, "/projects/shots/escape/secret.png")).status).toBe(404)
    } finally {
      fs.rmSync(link, { recursive: true, force: true })
    }
  })

  it("resolves only real pictures inside the folder", () => {
    expect(resolveShot(shotsDir, "demo/before-home-1280.png")).toBe(fs.realpathSync(path.join(shotsDir, "demo", "before-home-1280.png")))
    expect(resolveShot(shotsDir, "demo")).toBeNull()
    expect(resolveShot(path.join(root, "nowhere"), "demo/before-home-1280.png")).toBeNull()
  })

  it("cuts a tall PNG to its first rows when asked, and sends a short one whole", async () => {
    const base = await serve()
    const cut = await raw(base, "/projects/shots/demo/after-home-1280.png?top=100")
    expect(cut.status).toBe(200)
    expect(pngSize(cut.body)).toEqual({ width: 40, height: 100 })
    expect(greyRows(cut.body)).toEqual(Array.from({ length: 100 }, (_, row) => row))
    expect(Number(cut.headers["content-length"])).toBe(cut.body.length)
    const short = await raw(base, "/projects/shots/demo/before-home-1280.png?top=100")
    expect(short.body.equals(fs.readFileSync(path.join(shotsDir, "demo", "before-home-1280.png")))).toBe(true)
    expect((await raw(base, "/projects/shots/demo/fake.png?top=10")).body.toString()).toBe("not a png at all")
  })

  it("refuses a top that is not a number of rows", async () => {
    const base = await serve()
    for (const top of ["0", "-5", "1.5", "abc", "60000"]) expect((await raw(base, `/projects/shots/demo/after-home-1280.png?top=${top}`)).status, top).toBe(400)
  })
})

describe("cropPngTop", () => {
  it("keeps the rows above the cut, exactly", () => {
    const out = cropPngTop(png(31, 300), 7)!
    expect(pngSize(out)).toEqual({ width: 31, height: 7 })
    expect(greyRows(out)).toEqual([0, 1, 2, 3, 4, 5, 6])
  })

  it("leaves what it cannot cut to the caller", () => {
    expect(cropPngTop(png(10, 10), 10)).toBeNull()
    expect(cropPngTop(png(10, 10, 1), 5)).toBeNull()
    expect(cropPngTop(Buffer.from("not a png"), 5)).toBeNull()
    expect(cropPngTop(png(10, 10), 0)).toBeNull()
  })
})
