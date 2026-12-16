// @vitest-environment node
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

// The v5 codemod (W5-19, Δ-234 proposed; plan 3.8). Kaleb, on asChild: "Remove it; the codemod
// converts (Recommended)". It runs on a temp copy of tests/fixtures/codemod-v5/input, placeholder
// code shaped like GlobalVision and Boutique, and the result must equal expected/.

const root = path.resolve(__dirname, "../..")
const script = path.join(root, "scripts/codemod-v5.mjs")
const fixtures = path.join(root, "tests/fixtures/codemod-v5")

function snapshot(dir: string): Record<string, string> {
  const out: Record<string, string> = {}
  const walk = (current: string) => {
    for (const name of fs.readdirSync(current).sort()) {
      const full = path.join(current, name)
      if (fs.statSync(full).isDirectory()) walk(full)
      else out[path.relative(dir, full).replace(/\\/g, "/")] = fs.readFileSync(full, "utf8")
    }
  }
  walk(dir)
  return out
}

function codemod(cwd: string, ...args: string[]) {
  const result = spawnSync(process.execPath, [script, ...args], { cwd, encoding: "utf8" })
  return { code: result.status, out: result.stdout, err: result.stderr }
}

let work = ""
beforeEach(() => {
  work = fs.mkdtempSync(path.join(os.tmpdir(), "codemod-v5-"))
  fs.cpSync(path.join(fixtures, "input"), path.join(work, "input"), { recursive: true })
})
afterEach(() => {
  fs.rmSync(work, { recursive: true, force: true })
})

describe("codemod-v5", () => {
  it("changes nothing on a dry run, and prints the diff and what it would change", () => {
    const before = snapshot(path.join(work, "input"))
    const result = codemod(work, "input")
    expect(result.code).toBe(0)
    expect(snapshot(path.join(work, "input"))).toEqual(before)
    expect(result.out).toContain("7 files read, 5 would change (a dry run: run again with --write)")
    expect(result.out).toContain("--- input/globalvision/components/jobs/job-actions.tsx")
    expect(result.out).toContain('+    <Button variant="ghost" render={<Link href={`/jobs/${code}`} />}>Open {code}</Button>')
  })

  it("writes what expected/ holds with --write, and a second run changes nothing", () => {
    const write = codemod(work, "input", "--write")
    expect(write.code).toBe(0)
    expect(write.out).toContain("5 changed")
    expect(snapshot(path.join(work, "input"))).toEqual(snapshot(path.join(fixtures, "expected")))
    const again = codemod(work, "input", "--write")
    expect(again.code).toBe(0)
    expect(again.out).toContain("0 changed")
    expect(snapshot(path.join(work, "input"))).toEqual(snapshot(path.join(fixtures, "expected")))
  })

  it("leaves the ui folder alone unless --include-ui", () => {
    codemod(work, "input", "--write")
    const ui = path.join(work, "input/globalvision/components/ui/button.tsx")
    expect(fs.readFileSync(ui, "utf8")).toBe(fs.readFileSync(path.join(fixtures, "input/globalvision/components/ui/button.tsx"), "utf8"))
    const result = codemod(work, "input/globalvision", "--write", "--include-ui")
    expect(result.out).toContain("changed input/globalvision/components/ui/button.tsx")
    expect(fs.readFileSync(ui, "utf8")).toContain('<Base render={<a href="/" />}>Home</Base>')
  })

  it("reports every hand edit with its file, line and step, and writes the report file", () => {
    const result = codemod(work, "input", "--report", "report.md")
    const report = fs.readFileSync(path.join(work, "report.md"), "utf8")
    const steps = [
      ["input/boutique/src/OrderCard.tsx:27:", "forceMount on SheetContent"],
      ["input/boutique/src/OrderCard.tsx:35:", "asChild on Pressable with a conditional child"],
      ["input/boutique/src/theme.css:2:", "[data-state=…] in CSS"],
      ["input/boutique/src/theme.css:6:", "Radix's scroll lock is gone"],
      ["input/boutique/tests/order-card.test.tsx:8:", "data-state in a test"],
      ["input/globalvision/app/settings/settings-tabs.tsx:22:", "onValueCommit on Slider: rename it onValueCommitted"],
      ["input/globalvision/components/jobs/job-actions.tsx:38:", "onEscapeKeyDown on DialogContent"],
      ["input/globalvision/components/jobs/job-actions.tsx:39:", "onOpenAutoFocus on DialogContent: use initialFocus"],
      ["input/globalvision/components/jobs/job-actions.tsx:51:", "asChild on DialogClose around a link (<Link>)"],
      ["input/globalvision/components/jobs/job-actions.tsx:54:", "a dynamic asChild on Button"],
      ["input/globalvision/components/jobs/job-actions.tsx:68:", "a data-state selector on Button the codemod cannot map"],
      ["input/globalvision/components/jobs/job-actions.tsx:83:", 'asChild on DropdownMenuTrigger from "@/components/ui/dropdown-menu": not a registry part yet; it moves to render when dropdown-menu moves to the registry\'s Menu'],
      ["input/globalvision/components/jobs/job-actions.tsx:85:", "group-data-[state=…] or peer-data-[state=…]"],
      ["input/globalvision/components/jobs/status-select.tsx:27:", "a Select whose items it cannot see (<StatusOption>, line 33)"],
      ["input/globalvision/components/jobs/status-select.tsx:31:", "onCloseAutoFocus on SelectContent: use finalFocus"],
      // A selector string outside a test (fix list item 11): GlobalVision's ECHELON capture key and its
      // triage tabs read Radix's data-state this way.
      ["input/globalvision/components/jobs/status-select.tsx:42:", 'data-state in a string (a selector): if it reads a migrated part, read its new attribute. A closed Select keeps its list box mounted and hidden, so :not([data-state="closed"]) becomes :not([hidden]) or [data-open]'],
      ["input/globalvision/components/jobs/status-select.tsx:43:", "data-state in a string (a selector)"],
      ["input/globalvision/components/nav/phone-nav.tsx:16:", "asChild on SheetClose around a link (<Link>)"],
      ["input/globalvision/components/nav/phone-nav.tsx:19:", "asChild on SheetClose around a link (<NavItem>)"],
      ["input/globalvision/components/nav/phone-nav.tsx:23:", "asChild on SheetClose around a link (<Link>)"],
      ["input/globalvision/components/nav/phone-nav.tsx:41:", "asChild on DialogTrigger around a link (<a>)"],
      ["input/globalvision/components/nav/phone-nav.tsx:46:", "asChild on DialogClose around a link (<a>)"],
    ]
    for (const [where, step] of steps) {
      expect(result.out).toContain(`${where} ${step}`)
      expect(report).toContain(`- ${where} ${step}`)
    }
    expect(result.out).toContain(`By hand (${steps.length + 1}):`)
    // The Select whose items are a map of SelectItem is not reported.
    expect(result.out).not.toContain("status-select.tsx:7:")
  })

  it("exits 2 on a file it cannot parse, and leaves that file alone", () => {
    const broken = path.join(work, "input/broken.tsx")
    fs.writeFileSync(broken, "export const Broken = () => <Button asChild><a href='/'>x</a>\n")
    const result = codemod(work, "input", "--write")
    expect(result.code).toBe(2)
    expect(result.err).toContain("codemod-v5: cannot parse input/broken.tsx")
    expect(fs.readFileSync(broken, "utf8")).toBe("export const Broken = () => <Button asChild><a href='/'>x</a>\n")
  })

  it("holds its table equal to the registry's exports", async () => {
    const { V5_TABLE } = (await import(script)) as { V5_TABLE: Record<string, Record<string, string>> }
    for (const [item, parts] of Object.entries(V5_TABLE)) {
      const source = fs.readFileSync(path.join(root, "registry/new-york/ui", `${item}.tsx`), "utf8")
      const exported = new Set<string>()
      for (const match of source.matchAll(/^export \{([^}]*)\}/gm)) for (const name of match[1].split(",")) exported.add(name.trim().split(/\s+as\s+/).pop()!)
      for (const match of source.matchAll(/^export (?:function|const) (\w+)/gm)) exported.add(match[1])
      const components = [...exported].filter((name) => /^[A-Z][a-z]/.test(name)).sort()
      expect(Object.keys(parts).sort(), `${item}.tsx`).toEqual(components)
    }
  })

  // Fix list item 12: every registry part that moved from Radix to Base UI is in the table, so its
  // state classes are rewritten. bcb1576 is the v4.3.0 registry, the last on Radix.
  it("holds every registry file that moved from Radix to Base UI in its table", async () => {
    const { V5_TABLE } = (await import(script)) as { V5_TABLE: Record<string, Record<string, string>> }
    const folder = path.join(root, "registry/new-york/ui")
    const moved: string[] = []
    for (const name of fs.readdirSync(folder).filter((file) => file.endsWith(".tsx"))) {
      if (!/from "@base-ui\/react/.test(fs.readFileSync(path.join(folder, name), "utf8"))) continue
      const before = spawnSync("git", ["show", `bcb1576:registry/new-york/ui/${name}`], { cwd: root, encoding: "utf8" })
      if (before.status === 0 && /from "@radix-ui\//.test(before.stdout)) moved.push(name.replace(/\.tsx$/, ""))
    }
    expect(moved.length).toBeGreaterThan(5)
    expect(moved).toContain("task-check")
    expect(moved.filter((item) => !(item in V5_TABLE))).toEqual([])
  })

  it("maps the state classes, and on a trigger open to data-[popup-open]", async () => {
    const { mapStateClasses } = (await import(script)) as { mapStateClasses: (value: string, trigger?: boolean, selectItem?: boolean) => string }
    expect(mapStateClasses("p-2 data-[state=open]:bg-x hover:data-[state=checked]:ring-1 data-[state=inactive]:hidden")).toBe("p-2 data-[open]:bg-x hover:data-[checked]:ring-1 not-data-[active]:hidden")
    expect(mapStateClasses("data-[state=open]:bg-x data-[state=closed]:opacity-0", true)).toBe("data-[popup-open]:bg-x not-data-[popup-open]:opacity-0")
    // A Select item (slice 2's Breaking 2, added on the merge): Base UI marks the chosen item
    // data-selected, where Radix wrote data-state="checked".
    expect(mapStateClasses("data-[state=checked]:font-semibold data-[state=unchecked]:opacity-80", false, true)).toBe("data-[selected]:font-semibold not-data-[selected]:opacity-80")
    // group- and peer- point at another element: left alone, reported.
    expect(mapStateClasses("group-data-[state=open]:rotate-180 peer-data-[state=checked]:block")).toBe("group-data-[state=open]:rotate-180 peer-data-[state=checked]:block")
  })

  it("reports an expression in render on a part that puts content of its own inside it (slice 5, Δ-239)", () => {
    // Under render an element's own children win over the part's: <Badge asChild>{time}</Badge>
    // became <Badge render={time} /> and lost the overdue icon on this repository's DueDate.
    const file = path.join(work, "input/due.tsx")
    fs.writeFileSync(
      file,
      [
        'import { Badge } from "@/components/ui/badge"',
        'import { Pressable } from "@/components/ui/pressable"',
        "export const Due = ({ time, link }: { time: React.ReactElement; link: React.ReactElement }) => (",
        "  <>",
        "    <Badge asChild variant=\"icon\">{time}</Badge>",
        "    <Pressable asChild>{link}</Pressable>",
        "  </>",
        ")",
        "",
      ].join("\n"),
    )
    const result = codemod(work, "input/due.tsx")
    expect(result.out).toContain("input/due.tsx:5: render on Badge is an expression: if that element has children of its own, move them inside Badge")
    // Pressable puts nothing of its own inside the element, so it is not reported.
    expect(result.out).not.toContain("input/due.tsx:6:")
  })

  it("leaves asChild on a Dialog or Sheet trigger or close around a link, and reports it (Δ-239)", () => {
    // Base UI gives a non-button Close or trigger role="button": render would turn a phone nav's links
    // into buttons, without aria-current="page" as links. GlobalVision and Boutique nest them this way.
    const file = "input/globalvision/components/nav/phone-nav.tsx"
    const result = codemod(work, file, "--write")
    expect(result.code).toBe(0)
    const close = 'render would turn the link into a button (role="button"), so it is left as it was; move it by hand: a controlled Sheet (open and onOpenChange) whose links close it in onClick, with no SheetClose around them, as examples/operations-queue.tsx does'
    expect(result.out).toContain(`${file}:16: asChild on SheetClose around a link (<Link>): ${close}`)
    expect(result.out).toContain(`${file}:19: asChild on SheetClose around a link (<NavItem>): ${close}`)
    // A Button that hands a Link on: the Button is rewritten, the SheetClose around it is left.
    expect(result.out).toContain(`${file}:23: asChild on SheetClose around a link (<Link>): ${close}`)
    expect(result.out).toContain(`${file}:41: asChild on DialogTrigger around a link (<a>): render would turn the link into a button (role="button"), so it is left as it was; move it by hand: a controlled Dialog (open and onOpenChange) whose link opens it in onClick, with no DialogTrigger around it`)
    expect(result.out).toContain(`${file}:46: asChild on DialogClose around a link (<a>): render would turn the link into a button (role="button")`)
    // The control: a SheetClose around a Button is rewritten, with no report.
    expect(result.out).not.toContain(`${file}:30:`)
    const written = fs.readFileSync(path.join(work, file), "utf8")
    expect(written.match(/<SheetClose asChild>/g)).toHaveLength(3)
    expect(written).toContain('<SheetClose asChild>\n            <Link href="/jobs" aria-current={path === "/jobs" ? "page" : undefined} className="data-[state=open]:underline">Jobs</Link>')
    expect(written).toContain('<SheetClose asChild>\n            <Button variant="ghost" render={<Link href="/quotes" />}>Quotes</Button>')
    expect(written).toContain('<SheetClose render={<Button variant="outline" />}>Close</SheetClose>')
    expect(written).toContain('<DialogClose asChild>\n          <a href="/help">Read the guide</a>')
    expect(written).not.toContain("nativeButton")
  })
})
