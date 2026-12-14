import { expect, test, type Page } from "@playwright/test"
import { goto } from "./navigate"

// The navigation helper (wave 2 open issue 4) on a stand-in page: Windows' refusal of a socket cannot
// be caused on purpose without starving the machine, so the stand-in throws the browser's own message.

const REFUSED = "page.goto: net::ERR_NO_BUFFER_SPACE at http://127.0.0.1:4173/?page=print\nCall log:\n  - navigating to ..."

function standIn(failures: string[], answers: boolean[] = [true]) {
  const calls = { goto: 0, head: 0 }
  const page = {
    goto: async () => {
      calls.goto += 1
      const failure = failures.shift()
      if (failure) throw new Error(failure)
      return null
    },
    request: {
      head: async () => {
        calls.head += 1
        const ok = answers.length > 1 ? answers.shift()! : answers[0]
        return { ok: () => ok }
      },
    },
  } as unknown as Pick<Page, "goto" | "request">
  return { page, calls }
}

test("a refused socket: it waits for the server to answer, goes again once, and says so", async () => {
  const { page, calls } = standIn([REFUSED], [false, true])
  await goto(page, "/?page=print")
  expect(calls).toEqual({ goto: 2, head: 2 })
  expect(test.info().annotations.map((note) => note.type)).toContain("socket refused")
})

test("a second refusal fails the test", async () => {
  const { page } = standIn([REFUSED, REFUSED])
  await expect(goto(page, "/?page=print")).rejects.toThrow(/ERR_NO_BUFFER_SPACE/)
})

test("any other failure fails at once, with no second try", async () => {
  const { page, calls } = standIn(["page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/"])
  await expect(goto(page, "/")).rejects.toThrow(/ERR_CONNECTION_REFUSED/)
  expect(calls).toEqual({ goto: 1, head: 0 })
})
