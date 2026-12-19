import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

import type { ApprovalSet } from "../../showcase/src/approvals/types"
import { checkAnswer, checkSet, countAnswered, groupApprovals, localStamp, mergeAnswers, readAnswers, viewsOf } from "../../showcase/src/approvals/validate"

// The approval tool's rules (ECH-527, approvals/README.md): the validator the page, the server and this
// file share. The last test holds every approvals file in the repository to them, so a set with a
// mistake fails `npm test` before the owner opens it.

const EM_DASH = String.fromCharCode(0x2014)

function demo(): ApprovalSet {
  return {
    id: "demo",
    title: "Demo",
    created: "2026-12-15",
    groups: [
      { id: "g", title: "Group" },
      { id: "q", title: "Questions" },
    ],
    items: [
      { id: "c1", group: "g", kind: "change", title: "A change", what: "It changed.", page: "?page=ops-queue&design=operations" },
      { id: "c2", group: "g", kind: "change", title: "Another", what: "It changed too.", images: [{ src: "demo/before.png", label: "Before" }] },
      {
        id: "q1",
        group: "q",
        kind: "question",
        title: "Which?",
        what: "Pick one.",
        page: "?component=button&quadrants=1",
        views: ["light"],
        options: [
          { value: "a", label: "A", recommended: true, asBuilt: true },
          { value: "b", label: "B" },
        ],
      },
      { id: "b1", group: "g", kind: "batch", title: "Invisible", what: "Nothing to see.", lines: ["Tests."] },
    ],
  }
}

const problemsOf = (change: (set: Record<string, any>) => void) => {
  const set = JSON.parse(JSON.stringify(demo()))
  change(set)
  return checkSet(set).problems.join("\n")
}

describe("checkSet", () => {
  it("takes a set that follows the rules", () => {
    const { set, problems } = checkSet(demo())
    expect(problems).toEqual([])
    expect(set?.items).toHaveLength(4)
  })

  it("refuses a question with no recommended option, two of them, or one not listed first", () => {
    expect(problemsOf((set) => delete set.items[2].options[0].recommended)).toMatch(/q1: a question needs exactly one recommended option \(found 0\)/)
    expect(problemsOf((set) => (set.items[2].options[1].recommended = true))).toMatch(/found 2/)
    expect(
      problemsOf((set) => {
        set.items[2].options[0].recommended = false
        set.items[2].options[1].recommended = true
      }),
    ).toMatch(/q1: the recommended option must be listed first/)
  })

  it("refuses a question with one option or six", () => {
    expect(problemsOf((set) => set.items[2].options.splice(1))).toMatch(/q1: a question needs 2 to 5 options/)
    expect(
      problemsOf((set) => {
        for (const value of ["c", "d", "e", "f"]) set.items[2].options.push({ value, label: value })
      }),
    ).toMatch(/2 to 5 options/)
  })

  it("refuses duplicate ids, an unknown group, an unknown kind, a batch with no lines", () => {
    expect(problemsOf((set) => (set.items[1].id = "c1"))).toMatch(/Two items share the id "c1"/)
    expect(problemsOf((set) => (set.items[0].group = "nope"))).toMatch(/c1: its group "nope" is not in groups/)
    expect(problemsOf((set) => (set.items[0].kind = "tweak"))).toMatch(/c1: kind must be change, question or batch/)
    expect(problemsOf((set) => delete set.items[3].lines)).toMatch(/b1: a batch needs lines/)
  })

  it("refuses a change with nothing to show and a page that is not a showcase address", () => {
    expect(problemsOf((set) => delete set.items[0].page)).toMatch(/c1: a change needs a page or images to show/)
    expect(problemsOf((set) => (set.items[0].page = "page=ops-queue"))).toMatch(/starting with "\?"/)
    expect(problemsOf((set) => (set.items[0].page = "?embed=1&page=ops-queue"))).toMatch(/must not hold embed=/)
    expect(problemsOf((set) => (set.items[0].page = "?design=operations"))).toMatch(/must name a page/)
  })

  it("refuses views it cannot draw and pictures outside the set's folder", () => {
    expect(problemsOf((set) => (set.items[0].views = ["light", "sepia"]))).toMatch(/views must list light, dark or phone/)
    expect(problemsOf((set) => (set.items[0].views = ["light", "light"]))).toMatch(/each once/)
    expect(problemsOf((set) => (set.items[1].images[0].src = "../secret.png"))).toMatch(/images\[0\]\.src must be a picture in approvals\/demo\//)
    expect(problemsOf((set) => (set.items[1].images[0].src = "demo/notes.txt"))).toMatch(/png, jpg/)
  })

  it("refuses an em dash anywhere, and says where", () => {
    expect(problemsOf((set) => (set.items[0].what = `It changed ${EM_DASH} a lot.`))).toMatch(/items\[0\]\.what has an em dash/)
    expect(problemsOf((set) => (set.title = `Demo ${EM_DASH} one`))).toMatch(/title has an em dash/)
  })

  it("defaults the frames to light, dark and phone", () => {
    expect(viewsOf({})).toEqual(["light", "dark", "phone"])
    expect(viewsOf({ views: ["phone"] })).toEqual(["phone"])
  })
})

describe("checkAnswer", () => {
  const set = demo()

  it("takes an approval, a change with its note, a later", () => {
    expect(checkAnswer(set, { itemId: "c1", verdict: "approved" })).toEqual({ answer: { itemId: "c1", verdict: "approved" } })
    expect(checkAnswer(set, { itemId: "c1", verdict: "change", note: "  Darker.  " })).toEqual({ answer: { itemId: "c1", verdict: "change", note: "Darker." } })
    expect(checkAnswer(set, { itemId: "q1", verdict: "later" }).answer).toEqual({ itemId: "q1", verdict: "later" })
  })

  it("refuses an unknown item or option with a clear message", () => {
    expect(checkAnswer(set, { itemId: "zz", verdict: "approved" }).problem).toBe('No item "zz" in demo.')
    expect(checkAnswer(set, { itemId: "q1", verdict: "approved", option: "z" }).problem).toBe('"z" is not an option of q1 (a, b).')
    expect(checkAnswer(set, { itemId: "c1", verdict: "approved", option: "a" }).problem).toBe("c1 is not a question: it has no options.")
    expect(checkAnswer(set, { itemId: "q1", verdict: "approved" }).problem).toMatch(/needs the chosen option/)
    expect(checkAnswer(set, { itemId: "c1", verdict: "yes" }).problem).toMatch(/approved, change or later/)
    expect(checkAnswer(set, { itemId: "c1", verdict: "change", note: "x".repeat(5000) }).problem).toMatch(/at most 4000/)
  })
})

describe("mergeAnswers", () => {
  const set = demo()

  it("stamps each answer, replaces an earlier one, and keeps the set's order", () => {
    const first = mergeAnswers(set, null, [{ itemId: "b1", verdict: "later" }], "t1")
    const second = mergeAnswers(set, first, [{ itemId: "q1", verdict: "approved", option: "a" }, { itemId: "b1", verdict: "approved" }], "t2")
    expect(Object.keys(second.answers)).toEqual(["q1", "b1"])
    expect(second.answers.b1).toEqual({ verdict: "approved", at: "t2" })
    expect(second.answers.q1).toEqual({ verdict: "approved", option: "a", at: "t2" })
    expect(second.updated).toBe("t2")
  })

  it("keeps an answer to an item the set no longer has, last", () => {
    const merged = mergeAnswers(set, { id: "demo", answers: { gone: { verdict: "approved", at: "t0" } } }, [{ itemId: "c1", verdict: "approved" }], "t1")
    expect(Object.keys(merged.answers)).toEqual(["c1", "gone"])
  })

  it("approves a group in one go: the items with no answer, a question with its recommended option", () => {
    expect(groupApprovals(set, "q", {})).toEqual([{ itemId: "q1", verdict: "approved", option: "a" }])
    expect(groupApprovals(set, "g", { c1: { verdict: "later", at: "t" } }).map((answer) => answer.itemId)).toEqual(["c2", "b1"])
  })

  it("reads an answers file leniently and counts what is answered", () => {
    const file = readAnswers({ answers: { c1: { verdict: "approved", at: "t" }, c2: { verdict: "maybe" }, nope: 3 } }, "demo")
    expect(file).toEqual({ id: "demo", answers: { c1: { verdict: "approved", at: "t" } } })
    expect(countAnswered(set, file.answers)).toBe(1)
  })

  it("stamps the time with the machine's offset", () => {
    expect(localStamp(new Date(2026, 11, 15, 21, 10, 5))).toMatch(/^2026-12-15T21:10:05[+-]\d{2}:\d{2}$/)
  })
})

describe("the approvals files in the repository", () => {
  const dir = path.resolve(__dirname, "../../approvals")
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((name) => name.endsWith(".json") && !name.endsWith(".answers.json")) : []

  it("include the demo set", () => {
    expect(files).toContain("fixture-demo.json")
  })

  for (const name of files) {
    it(`${name} follows the rules, and its id is its file name`, () => {
      const { set, problems } = checkSet(JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")))
      expect(problems).toEqual([])
      expect(set?.id).toBe(name.replace(/\.json$/, ""))
      for (const item of set?.items ?? []) {
        for (const image of item.images ?? []) expect(fs.existsSync(path.join(dir, image.src)), `${item.id}: ${image.src}`).toBe(true)
      }
    })
  }
})

// A second round (ECH-527, 2026-12-18): v5-1-0-r2 puts back to Kaleb only the items of v5-1-0 he did
// not approve as recommended: a "Needs a change", or a question approved with another option. Each
// keeps its first round's kind, group, page, views and records, a question keeps its option values
// with his choice now first and recommended, and its pictures are the first round's, byte for byte.
describe("v5-1-0's second round", () => {
  const dir = path.resolve(__dirname, "../../approvals")
  const read = (name: string) => JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"))

  it("v5-1-0-r2 holds the three items Kaleb asked to change, as the first round showed them, with today's pictures", () => {
    expect(fs.existsSync(path.join(dir, "v5-1-0-r2.json")), "approvals/v5-1-0-r2.json").toBe(true)
    const first: ApprovalSet = read("v5-1-0.json")
    const second: ApprovalSet = read("v5-1-0-r2.json")
    const answers: Record<string, { verdict: string; option?: string }> = read("v5-1-0.answers.json").answers
    const asked = first.items.filter((item) => {
      const answer = answers[item.id]
      if (!answer) return false
      if (answer.verdict === "change") return true
      return item.kind === "question" && answer.option !== undefined && answer.option !== item.options.find((option) => option.recommended)?.value
    })
    expect(asked.map((item) => item.id)).toEqual(["v510-list-static", "v510-select-all", "v510-filter-single"])
    expect(second.items.map((item) => item.id)).toEqual(asked.map((item) => item.id))
    expect(second.version).toBe(first.version)
    for (const item of second.items) {
      const before = asked.find((entry) => entry.id === item.id)!
      for (const key of ["kind", "group", "page", "views", "records"] as const) expect(item[key], `${item.id}.${key}`).toEqual(before[key])
      expect(second.groups.some((group) => group.id === item.group), `${item.id}: its group`).toBe(true)
      expect(item.what, `${item.id}: says what changed`).not.toBe(before.what)
      if (item.kind === "question" && before.kind === "question") {
        expect(item.options.map((option) => option.value).sort(), item.id).toEqual(before.options.map((option) => option.value).sort())
        const chosen = answers[item.id].option
        expect(item.options[0].value, `${item.id}: his choice comes first`).toBe(chosen)
        expect(item.options[0].recommended, `${item.id}: his choice is recommended`).toBe(true)
        expect(item.options[0].asBuilt, `${item.id}: his choice is built`).toBe(true)
      }
      const pictures = (item.images ?? []).map((image) => path.basename(image.src))
      expect(pictures, `${item.id}: the first round's pictures`).toEqual((before.images ?? []).map((image) => path.basename(image.src)))
      for (const image of item.images ?? []) {
        const original = (before.images ?? []).find((entry) => path.basename(entry.src) === path.basename(image.src))!
        expect(fs.readFileSync(path.join(dir, image.src)).equals(fs.readFileSync(path.join(dir, original.src))), `${item.id}: ${image.src} is today's picture`).toBe(true)
      }
    }
  })
})
