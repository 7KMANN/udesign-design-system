// Autocomplete's runner (v5.1.0, Δ-270 proposed), with no React, so the part and a test read one set
// of rules. autocomplete.tsx draws it on Base UI Autocomplete.
//
// - A free text (an address, a place, an organization) asks the server for suggestions as one types:
//   150ms after the last key (DESIGN.md "Command menu", "Finding", as the command menu's sources),
//   once the text holds at least minLength characters, spaces aside (2 by default).
// - Each new text aborts the request before it through its AbortController, and an answer that comes
//   back after a newer text was typed never shows, even from a server that ignores the abort.
// - The wait shows at once ("loading"), so the newest text never shows an older text's suggestions.
// - A request that fails, other than by its abort, turns the state to "failed"; retry() asks again for
//   the same text at once.

export interface Suggestion {
  /** Unique among one answer's suggestions. */
  value: string
  /** What the field shows once it is picked. */
  label: string
  /** A quiet second line: the city of an address, an organization's town. */
  description?: string
}

export type SuggestState =
  | { status: "idle" }
  | { status: "loading"; text: string }
  | { status: "ready"; text: string; items: readonly Suggestion[] }
  | { status: "failed"; text: string }

export interface SuggestRunnerOptions {
  /** Asks the server. Abort the request when the signal fires: a newer text replaced it. */
  suggest: (text: string, signal: AbortSignal) => Promise<readonly Suggestion[]>
  onState: (state: SuggestState) => void
  /** The wait after the last key, in ms: SUGGEST_DELAY. */
  delay?: number
  /** The fewest characters, spaces aside, that ask the server: 2. */
  minLength?: number
}

/** DESIGN.md "Command menu", "Finding": a server search runs 150ms after the last key. */
export const SUGGEST_DELAY = 150

export const SUGGEST_MIN_LENGTH = 2

export interface SuggestRunner {
  /** The field's text changed: wait, then ask; under minLength, go idle and ask nothing. */
  input(text: string): void
  /** Asks again for the last text, at once (the "Réessayer" row). */
  retry(): void
  /** Aborts what waits or runs, sends no more state for it and forgets the text: input() asks again after it, the same text too. */
  dispose(): void
}

export function createSuggestRunner({ suggest, onState, delay = SUGGEST_DELAY, minLength = SUGGEST_MIN_LENGTH }: SuggestRunnerOptions): SuggestRunner {
  let timer: ReturnType<typeof setTimeout> | null = null
  let controller: AbortController | null = null
  let state: SuggestState = { status: "idle" }

  const emit = (next: SuggestState) => {
    state = next
    onState(next)
  }
  const cancel = () => {
    if (timer !== null) clearTimeout(timer)
    timer = null
    controller?.abort()
    controller = null
  }
  const long = (text: string) => text.trim().length >= minLength

  const ask = (text: string) => {
    timer = null
    const current = new AbortController()
    controller = current
    let request: Promise<readonly Suggestion[]>
    try {
      request = Promise.resolve(suggest(text, current.signal))
    } catch (error) {
      request = Promise.reject(error)
    }
    request.then(
      (items) => {
        if (current.signal.aborted || controller !== current) return
        controller = null
        emit({ status: "ready", text, items: [...items] })
      },
      () => {
        if (current.signal.aborted || controller !== current) return
        controller = null
        emit({ status: "failed", text })
      },
    )
  }

  return {
    input(text) {
      // The same text while it waits or shows asks nothing more; after a failure, retry() asks again.
      if ((state.status === "loading" || state.status === "ready") && state.text === text) return
      cancel()
      if (!long(text)) {
        emit({ status: "idle" })
        return
      }
      emit({ status: "loading", text })
      timer = setTimeout(() => ask(text), delay)
    },
    retry() {
      if (state.status === "idle") return
      const text = state.text
      cancel()
      if (!long(text)) return
      emit({ status: "loading", text })
      ask(text)
    },
    dispose() {
      // Forgets the text too, without a word to onState: after React's StrictMode remount, the same
      // text asks again rather than waiting on a request that was aborted.
      cancel()
      state = { status: "idle" }
    },
  }
}
