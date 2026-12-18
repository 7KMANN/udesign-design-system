import * as React from "react"
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { memoryRecentStore } from "@/components/ui/command-core"
import { CommandMenuProvider, useCommandContext, useCommandMenu, useCommands, type CommandMenuItem } from "@/components/ui/command-menu"

// W3-31 (D-94 proposed): the command menu on Base UI Autocomplete inside the registry Dialog.

function Screen({ onArchive = () => undefined, onStatus = () => undefined, withContext = true }: { onArchive?: () => void; onStatus?: (status: string) => void; withContext?: boolean }) {
  useCommands(
    [
      { id: "goto-queue", label: "Job queue", group: "goto", keywords: ["file"] },
      { id: "goto-table", label: "Production table", group: "goto" },
      { id: "new-job", label: "New job", group: "create", shortcut: ["mod", "j"] },
    ],
    [],
  )
  useCommandContext(
    withContext
      ? {
          label: "J-2418",
          items: [
            { id: "archive", label: "Archive", group: "context", run: onArchive },
            {
              id: "status",
              label: "Change status…",
              group: "context",
              children: () => [
                { id: "status-ready", label: "Ready", group: "context", run: () => onStatus("ready") },
                { id: "status-hold", label: "On hold", group: "context", run: () => onStatus("hold") },
              ],
            },
          ],
        }
      : null,
    [withContext],
  )
  const menu = useCommandMenu()
  return (
    <main>
      <h1>Jobs</h1>
      <input aria-label="Search jobs" />
      <button type="button" onClick={menu.open}>
        Commands
      </button>
    </main>
  )
}

function setup(props: React.ComponentProps<typeof Screen> = {}, recent: string[] = []) {
  document.documentElement.lang = "en"
  const store = memoryRecentStore(recent)
  const user = userEvent.setup()
  const view = render(
    <CommandMenuProvider recentStore={store}>
      <Screen {...props} />
    </CommandMenuProvider>,
  )
  return { user, store, ...view }
}

const labels = () => screen.getAllByRole("option").map((option) => option.querySelector("span.truncate")?.textContent ?? option.textContent)
const groupLabels = () => Array.from(document.querySelectorAll<HTMLElement>('[data-slot="command-menu-group"]')).map((group) => group.getAttribute("aria-labelledby") && document.getElementById(group.getAttribute("aria-labelledby")!)?.textContent)

describe("CommandMenu", () => {
  it("opens with Ctrl+K from a field, named Command menu, the field a combobox", async () => {
    const { user } = setup()
    const field = screen.getByLabelText("Search jobs")
    field.focus()
    await user.keyboard("{Control>}k{/Control}")
    const dialog = await screen.findByRole("dialog", { name: "Command menu" })
    const input = within(dialog).getByRole("combobox", { name: "Search commands" })
    await waitFor(() => expect(input).toHaveFocus())
    // Cmd+K too, and it toggles.
    fireEvent.keyDown(window, { key: "k", metaKey: true })
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("orders the groups: Recent, the context, Go to, Create; Recent hides while typing", async () => {
    const { user } = setup({}, ["goto-table"])
    await user.keyboard("{Control>}k{/Control}")
    await screen.findByRole("dialog")
    expect(groupLabels()).toEqual(["Recent", "Actions for J-2418", "Go to", "Create"])
    expect(labels()).toEqual(["Production table", "Archive", "Change status…", "Job queue", "Production table", "New job"])
    await user.keyboard("job")
    await waitFor(() => expect(groupLabels()).toEqual(["Go to", "Create"]))
    expect(labels()).toEqual(["Job queue", "New job"])
  })

  it("finds a row ignoring accents and case, and says the count politely", async () => {
    const { user } = setup()
    await user.keyboard("{Control>}k{/Control}")
    await screen.findByRole("dialog")
    await user.keyboard("PRODUCTION")
    await waitFor(() => expect(labels()).toEqual(["Production table"]))
    await waitFor(() => expect(Array.from(document.querySelectorAll('[data-slot="command-menu"] [role="status"]')).map((node) => node.textContent)).toContain("1 result"))
  })

  it("runs a row with Enter after closing, and the focus goes back to the opener", async () => {
    const onArchive = vi.fn()
    const { user, store } = setup({ onArchive })
    const opener = screen.getByRole("button", { name: "Commands" })
    await user.click(opener)
    await screen.findByRole("dialog")
    await user.keyboard("arch")
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1))
    await user.keyboard("{Enter}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(onArchive).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(opener).toHaveFocus())
    expect(store.read()).toEqual(["archive"])
  })

  it("opens a sub-list with Enter, and Escape steps out of it before closing", async () => {
    const onStatus = vi.fn()
    const { user, store } = setup({ onStatus })
    await user.keyboard("{Control>}k{/Control}")
    await screen.findByRole("dialog")
    await user.keyboard("status{Enter}")
    await waitFor(() => expect(labels()).toEqual(["Ready", "On hold"]))
    expect(screen.getByRole("combobox")).toHaveValue("")
    expect(screen.getByRole("button", { name: "Back from Change status…" })).toBeInTheDocument()
    await user.keyboard("{Escape}")
    await waitFor(() => expect(groupLabels()).toEqual(["Actions for J-2418", "Go to", "Create"]))
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    await user.keyboard("status{Enter}")
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2))
    await user.keyboard("hold{Enter}")
    await waitFor(() => expect(onStatus).toHaveBeenCalledWith("hold"))
    // Recent keeps the parent the person reached from the top.
    expect(store.read()).toEqual(["status"])
  })

  it("closes on Escape when no sub-list is open", async () => {
    const { user } = setup()
    const field = screen.getByLabelText("Search jobs")
    await user.click(field)
    await user.keyboard("{Control>}k{/Control}")
    await screen.findByRole("dialog")
    await user.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(field).toHaveFocus())
  })

  it("shows the context as a chip that Backspace drops in an empty field", async () => {
    const { user } = setup()
    await user.keyboard("{Control>}k{/Control}")
    await screen.findByRole("dialog")
    expect(screen.getByRole("button", { name: "Remove J-2418" })).toBeInTheDocument()
    await user.keyboard("{Backspace}")
    await waitFor(() => expect(groupLabels()).toEqual(["Go to", "Create"]))
    expect(screen.queryByRole("button", { name: "Remove J-2418" })).toBeNull()
  })

  it("speaks French on a French page", async () => {
    document.documentElement.lang = "fr-CA"
    const user = userEvent.setup()
    render(
      <CommandMenuProvider recentStore={memoryRecentStore()}>
        <Screen />
      </CommandMenuProvider>,
    )
    document.documentElement.lang = "fr-CA"
    await user.keyboard("{Control>}k{/Control}")
    const dialog = await screen.findByRole("dialog", { name: "Menu des commandes" })
    expect(within(dialog).getByRole("combobox", { name: "Chercher une commande" })).toBeInTheDocument()
    expect(groupLabels()).toEqual(["Actions pour J-2418", "Aller à", "Créer"])
    document.documentElement.lang = "en"
  })

  it("runs a source after the query, with a Searching row, and offers Retry when it fails", async () => {
    document.documentElement.lang = "en"
    let fail = true
    // The failing search waits for the test, so the Searching row is still there when it is looked
    // for: under the full suite's load a search that failed at once could replace it first.
    let release = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const search = vi.fn(async (query: string): Promise<CommandMenuItem[]> => {
      if (fail) {
        await gate
        throw new Error("offline")
      }
      return [{ id: `job-${query}`, label: `Job ${query}`, group: "jobs" }]
    })
    const sources = [{ group: "jobs", search }]
    const user = userEvent.setup()
    render(
      <CommandMenuProvider recentStore={memoryRecentStore()} sources={sources} groups={[{ id: "jobs", label: "Jobs", order: 5 }]}>
        <Screen withContext={false} />
      </CommandMenuProvider>,
    )
    await user.keyboard("{Control>}k{/Control}")
    await screen.findByRole("dialog")
    await user.keyboard("2418")
    expect(await screen.findByText("Searching…")).toBeInTheDocument()
    release()
    const retry = await screen.findByRole("option", { name: "Search failed. Retry" })
    fail = false
    await user.click(retry)
    expect(await screen.findByRole("option", { name: "Job 2418" })).toBeInTheDocument()
    expect(search).toHaveBeenCalledTimes(2)
  })

  it("registers nothing and throws nothing without a provider", () => {
    expect(() => render(<Screen />)).not.toThrow()
    act(() => {
      fireEvent.keyDown(window, { key: "k", ctrlKey: true })
    })
    expect(screen.queryByRole("dialog")).toBeNull()
  })
})

// v5.1.0 slice C (Δ-273 proposed): an item in another language than the menu's says so (WCAG 3.1.2),
// so a screen reader reads "Dashboard" in English inside a French menu.
describe("CommandMenu item language (Δ-273)", () => {
  function Mixed() {
    useCommands(
      [
        { id: "dash", label: "Dashboard", description: "Tableau de bord, version anglaise", lang: "en", group: "goto" },
        { id: "queue", label: "File des travaux", group: "goto" },
        { id: "locked", label: "Billing", description: "Not in this plan", disabled: "Pas dans ce forfait", lang: "en", group: "goto" },
      ],
      [],
    )
    return <main />
  }

  it("an item in another language marks its label with lang (WCAG 3.1.2, command-item-lang, Δ-273)", async () => {
    document.documentElement.lang = "fr-CA"
    const user = userEvent.setup()
    render(
      <CommandMenuProvider recentStore={memoryRecentStore()}>
        <Mixed />
      </CommandMenuProvider>,
    )
    await user.keyboard("{Control>}k{/Control}")
    await screen.findByRole("dialog", { name: "Menu des commandes" })
    expect(await screen.findByText("Dashboard")).toHaveAttribute("lang", "en")
    expect(screen.getByText("Tableau de bord, version anglaise"), "its description is in its language too").toHaveAttribute("lang", "en")
    expect(screen.getByText("File des travaux")).not.toHaveAttribute("lang")
    // A disabled item's reason is the menu's words, in the menu's language.
    expect(screen.getByText("Billing")).toHaveAttribute("lang", "en")
    expect(screen.getByText("Pas dans ce forfait")).not.toHaveAttribute("lang")
    document.documentElement.lang = "en"
  })
})
