import { expect, test, type Page } from "@playwright/test"

// Wave 2 open issue 4: under the full suite's load on the build machine (Windows, 4 workers, other
// runs beside it), a navigation failed with net::ERR_NO_BUFFER_SPACE: Windows refused the browser a
// socket (WSAENOBUFS: no buffer space or no free port) before a byte of the page arrived. That is the
// machine, not the page, and the test had not started. A navigation that fails so waits until the
// server answers a new connection, then goes once more; any other failure, or a second refusal, fails
// the test as before. The step says so in the report.

const NO_BUFFER_SPACE = /net::ERR_NO_BUFFER_SPACE/

/** The page the navigation reaches, as page.goto, again once if Windows refused the socket. */
type Navigate = Pick<Page, "goto" | "request">

export async function goto(page: Navigate, url: string, options?: Parameters<Page["goto"]>[1]) {
  try {
    return await page.goto(url, options)
  } catch (error) {
    if (!NO_BUFFER_SPACE.test(String(error))) throw error
    test.info().annotations.push({ type: "socket refused", description: `${url}: net::ERR_NO_BUFFER_SPACE (Windows refused a socket); went again once the server answered` })
    await expect
      .poll(() => page.request.head(url).then((response) => response.ok(), () => false), { message: "the server answers a new connection", timeout: 30_000 })
      .toBe(true)
    return page.goto(url, options)
  }
}
