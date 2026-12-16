import * as React from "react"
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import type { AnswersFile, ApprovalSet } from "../../showcase/src/approvals/types"
import { checkAnswer, mergeAnswers } from "../../showcase/src/approvals/validate"

// The approval tool's page (ECH-527) against a fake server: the Recommended option chosen before the
// owner looks, one tap or A to approve it, the keys that never fire while typing, the note's label,
// "Saved" said to a screen reader, and a failure that keeps the answer on screen. The live frames are
// the showcase's own (tests/e2e/approvals.spec.ts draws them); here they are a stand-in.

vi.mock("../../showcase/src/App", () => ({
  AddressFrame: (props: { address: string; theme: string; viewport: string; title: string }) => (
    <div data-testid="frame" data-address={props.address} data-theme={props.theme} data-viewport={props.viewport} title={props.title} />
  ),
}))

const { default: ApprovalsPage } = await import("../../showcase/src/approvals/ApprovalsPage")

const SET: ApprovalSet = {
  id: "demo",
  title: "Demo set",
  created: "2026-12-15",
  groups: [
    { id: "q", title: "Questions" },
    { id: "g", title: "Changes" },
  ],
  items: [
    {
      id: "q1",
      group: "q",
      kind: "question",
      title: "A clock beside the words?",
      what: "Pick one.",
      page: "?component=due-date&quadrants=1",
      views: ["light"],
      options: [
        { value: "a", label: "Words alone", description: "As built.", recommended: true, asBuilt: true },
        { value: "b", label: "A clock icon", description: "Beside both." },
      ],
    },
    { id: "c1", group: "g", kind: "change", title: "The side panel", what: "It opens on the right.", page: "?page=ops-queue&design=operations" },
    { id: "c2", group: "g", kind: "change", title: "The press screen", what: "Step done at the bottom.", page: "?page=ops-floor&design=operations" },
  ],
}

let file: AnswersFile
let failNext: string | null
let posts: unknown[]

function fakeServer() {
  return vi.fn(async (url: string, init?: RequestInit) => {
    const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })
    if (url === "/approvals/demo.json") return json(200, SET)
    if (url === "/approvals/demo.answers.json") return json(200, file)
    if (init?.method === "POST") {
      const body = JSON.parse(String(init.body))
      posts.push(body)
      if (failNext) {
        const error = failNext
        failNext = null
        return json(500, { error })
      }
      const inputs = url.endsWith("/answer-many") ? body.answers : [body]
      for (const input of inputs) {
        const checked = checkAnswer(SET, input)
        if (checked.problem) return json(400, { error: checked.problem })
      }
      file = mergeAnswers(SET, file, inputs, "2026-12-15T21:00:00-05:00")
      return json(200, file)
    }
    return json(404, { error: `nothing at ${url}` })
  })
}

beforeEach(() => {
  file = { id: "demo", answers: {} }
  failNext = null
  posts = []
  vi.stubGlobal("fetch", fakeServer())
  vi.spyOn(window, "scrollTo").mockImplementation(() => undefined)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

// The set shows in one task, and its keys bind in a later one: useShortcut binds in an effect, which
// React's scheduler runs in its own setImmediate after the commit (unless the commit itself starts more
// work, as the "Approve this group" button does). findByRole can return between the two, since it
// resolves on a setTimeout(0) after the heading shows, and on a loaded machine that timer comes first:
// a key pressed at once was lost (about one run in three, "a failed save" then found the first item
// still open). An awaited act() resolves from a setImmediate queued behind the scheduler's, so the
// keys are bound when open() returns.
async function open() {
  render(<ApprovalsPage id="demo" />)
  await screen.findByRole("heading", { level: 1, name: "Demo set" })
  await act(async () => {})
}

const status = () => screen.getByTestId("approve-status")

describe("the approval tool", () => {
  it("opens on the first item with the Recommended option first and chosen; one tap approves it", async () => {
    const user = userEvent.setup()
    await open()
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("A clock beside the words?")
    const options = within(screen.getByTestId("approve-options")).getAllByRole("radio")
    expect(options[0]).toHaveAccessibleName("Words alone, Recommended, as built")
    expect(options[0]).toHaveAttribute("aria-checked", "true")
    expect(options[0]).toHaveAccessibleDescription("As built.")
    const main = screen.getByRole("button", { name: "Approve recommended" })
    expect(main.tagName).toBe("BUTTON")
    await user.click(main)
    await waitFor(() => expect(status()).toHaveTextContent("Saved"))
    expect(posts).toEqual([{ itemId: "q1", verdict: "approved", option: "a" }])
    // It moves to the next item with no answer.
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("The side panel")
    expect(status()).toHaveAttribute("role", "status")
  })

  it("names the other choice when it is picked, and the arrows move between options, not items", async () => {
    const user = userEvent.setup()
    await open()
    const [first, second] = within(screen.getByTestId("approve-options")).getAllByRole("radio")
    first.focus()
    await user.keyboard("{ArrowDown}")
    expect(second).toHaveAttribute("aria-checked", "true")
    expect(second).toHaveFocus()
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("A clock beside the words?")
    expect(screen.getByRole("button", { name: "Approve choice" })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Approve choice" }))
    await waitFor(() => expect(posts).toEqual([{ itemId: "q1", verdict: "approved", option: "b" }]))
  })

  it("takes a key the moment it has opened, even on a loaded machine", async () => {
    // Makes the lost race certain: 3ms go by once the set first shows, so findByRole's setTimeout(0)
    // fires before the task in which React binds the keys. Without the act() in open(), ArrowRight is lost.
    let stalled = false
    const observer = new MutationObserver(() => {
      if (stalled || document.querySelector("h1")?.textContent !== "Demo set") return
      stalled = true
      process.nextTick(() => {
        const end = performance.now() + 3
        while (performance.now() < end) {
          // A busy machine.
        }
      })
    })
    observer.observe(document.body, { childList: true, subtree: true })
    try {
      await open()
    } finally {
      observer.disconnect()
    }
    expect(stalled).toBe(true)
    fireEvent.keyDown(document.body, { key: "ArrowRight" })
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("The side panel")
  })

  it("A, L and the arrows work on a desk; never with Ctrl held", async () => {
    await open()
    fireEvent.keyDown(document.body, { key: "ArrowRight" })
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("The side panel")
    fireEvent.keyDown(document.body, { key: "ArrowLeft" })
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("A clock beside the words?")
    fireEvent.keyDown(document.body, { key: "a", ctrlKey: true })
    expect(posts).toEqual([])
    await act(async () => {
      fireEvent.keyDown(document.body, { key: "a" })
    })
    await waitFor(() => expect(posts).toEqual([{ itemId: "q1", verdict: "approved", option: "a" }]))
    await waitFor(() => expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("The side panel"))
    await act(async () => {
      fireEvent.keyDown(document.body, { key: "l" })
    })
    await waitFor(() => expect(posts.at(-1)).toEqual({ itemId: "c1", verdict: "later" }))
  })

  it("N opens a labelled note box; keys typed in it stay in it; Save note saves the owner's words", async () => {
    const user = userEvent.setup()
    await open()
    fireEvent.keyDown(document.body, { key: "ArrowRight" })
    fireEvent.keyDown(document.body, { key: "n" })
    const note = await screen.findByRole("textbox", { name: "What should change?" })
    await waitFor(() => expect(note).toHaveFocus())
    await user.type(note, "Make it darker, and less wide.")
    expect(note).toHaveValue("Make it darker, and less wide.")
    expect(posts).toEqual([])
    // While the note is open, the one accent button is Save note.
    expect(screen.queryByTestId("approve-main")).toBeNull()
    await user.click(screen.getByRole("button", { name: "Save note" }))
    await waitFor(() => expect(posts).toEqual([{ itemId: "c1", verdict: "change", note: "Make it darker, and less wide." }]))
    await waitFor(() => expect(status()).toHaveTextContent("Saved"))
  })

  it("a failed save keeps the note on screen to try again, and says so", async () => {
    const user = userEvent.setup()
    await open()
    fireEvent.keyDown(document.body, { key: "ArrowRight" })
    await user.click(screen.getByRole("button", { name: "Needs a change" }))
    await user.type(screen.getByRole("textbox", { name: "What should change?" }), "Too pale.")
    failNext = "The disk is full."
    await user.click(screen.getByRole("button", { name: "Save note" }))
    await waitFor(() => expect(status()).toHaveTextContent("Not saved"))
    expect(screen.getByRole("textbox", { name: "What should change?" })).toHaveValue("Too pale.")
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("The side panel")
    await user.click(screen.getByRole("button", { name: "Save note" }))
    await waitFor(() => expect(status()).toHaveTextContent("Saved"))
    expect(file.answers.c1).toMatchObject({ verdict: "change", note: "Too pale." })
  })

  it("approves a group in one tap after a check that says how many; a question takes its recommended option", async () => {
    const user = userEvent.setup()
    await open()
    fireEvent.keyDown(document.body, { key: "ArrowRight" })
    await user.click(screen.getByRole("button", { name: "Approve this group" }))
    const dialog = await screen.findByRole("dialog", { name: "Approve 2 items" })
    expect(within(dialog).getByText("The side panel")).toBeInTheDocument()
    await user.click(within(dialog).getByRole("button", { name: "Approve 2 items" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(posts).toEqual([{ answers: [{ itemId: "c1", verdict: "approved" }, { itemId: "c2", verdict: "approved" }] }])
    // Back to the one item left, then the summary once it is answered.
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("A clock beside the words?")
    await user.click(screen.getByRole("button", { name: "Approve recommended" }))
    expect(await screen.findByRole("heading", { level: 2, name: "Summary" })).toBeInTheDocument()
  })

  it("shows what is wrong with a set that breaks the rules, instead of the set", async () => {
    const broken = { ...SET, items: [{ ...SET.items[0], options: [{ value: "a", label: "A" }, { value: "b", label: "B" }] }] }
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => new Response(JSON.stringify(url.endsWith(".answers.json") ? { id: "demo", answers: {} } : broken), { status: 200 })),
    )
    render(<ApprovalsPage id="demo" />)
    expect(await screen.findByText("demo.json needs fixing before it can be answered.")).toBeInTheDocument()
    expect(screen.getByText(/q1: a question needs exactly one recommended option/)).toBeInTheDocument()
  })
})
