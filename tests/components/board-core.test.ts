import { describe, expect, it } from "vitest"

import {
  BOARD_WORDS,
  IDLE,
  aimGrab,
  autoScroll,
  boardLanguage,
  cancelGrab,
  dropGrab,
  dropIndex,
  grabMoves,
  lift,
  limitState,
  moveGrab,
  moveValue,
  placeOf,
  step,
  type BoardLayout,
} from "@/components/ui/board-core"

// Wave 5 slice 3 (W5-15; D-111 and Δ-231 proposed): the board's model without React. The keys of the
// highlight (plan 3.5), the keyboard grab (idle, lifted, dropped or cancelled), where a held card
// lands under the pointer, the auto-scroll at the edges, the limit and the words.

const layout: BoardLayout = [
  { column: "todo", values: ["a1", "a2", "a3", "a4"] },
  { column: "empty", values: [] },
  { column: "doing", values: ["b1", "b2"] },
  { column: "folded", values: ["c1"], collapsed: true },
  { column: "done", values: ["d1", "d2", "d3"] },
]

describe("step: the highlight's keys", () => {
  it("Down and J, Up and K move in the column and stop at its ends", () => {
    expect(step(layout, "a1", "ArrowDown")).toBe("a2")
    expect(step(layout, "a1", "j")).toBe("a2")
    expect(step(layout, "a4", "ArrowDown")).toBe("a4")
    expect(step(layout, "a3", "ArrowUp")).toBe("a2")
    expect(step(layout, "a3", "k")).toBe("a2")
    expect(step(layout, "a1", "k")).toBe("a1")
  })

  it("Home and End go to the column's ends, Ctrl+Home and Ctrl+End to the board's", () => {
    expect(step(layout, "a3", "Home")).toBe("a1")
    expect(step(layout, "a2", "End")).toBe("a4")
    expect(step(layout, "d2", "ctrl+Home")).toBe("a1")
    expect(step(layout, "a2", "ctrl+End")).toBe("d3")
  })

  it("Right and Left keep the position or take the last, skipping empty and folded columns", () => {
    expect(step(layout, "a1", "ArrowRight")).toBe("b1")
    expect(step(layout, "a4", "ArrowRight")).toBe("b2")
    expect(step(layout, "b2", "ArrowRight")).toBe("d2")
    expect(step(layout, "d3", "ArrowLeft")).toBe("b2")
    expect(step(layout, "b1", "ArrowLeft")).toBe("a1")
    expect(step(layout, "d1", "ArrowRight")).toBe("d1")
    expect(step(layout, "a2", "ArrowLeft")).toBe("a2")
  })

  it("with no highlight every key starts at the first card, Ctrl+End at the last", () => {
    expect(step(layout, null, "ArrowDown")).toBe("a1")
    expect(step(layout, null, "ArrowRight")).toBe("a1")
    expect(step(layout, "gone", "k")).toBe("a1")
    expect(step(layout, null, "ctrl+End")).toBe("d3")
    expect(step([{ column: "x", values: [] }], null, "j")).toBeNull()
  })

  it("placeOf finds a card's column and place", () => {
    expect(placeOf(layout, "b2")).toEqual({ column: 2, index: 1 })
    expect(placeOf(layout, "nope")).toBeNull()
    expect(placeOf(layout, null)).toBeNull()
  })
})

describe("the grab: idle, lifted, then dropped or cancelled", () => {
  it("lifts a card where it is", () => {
    expect(lift(layout, "a2")).toEqual({ phase: "lifted", value: "a2", from: "todo", index: 1, to: "todo", at: 1 })
    expect(lift(layout, "nope")).toBe(IDLE)
    expect(lift(layout, "c1")).toBe(IDLE)
  })

  it("Up and Down move the slot in the column and stop at its ends; Home and End jump", () => {
    let grab = lift(layout, "a2")
    grab = moveGrab(layout, grab, "ArrowUp")
    expect(grab).toMatchObject({ to: "todo", at: 0 })
    grab = moveGrab(layout, grab, "ArrowUp")
    expect(grab).toMatchObject({ at: 0 })
    grab = moveGrab(layout, grab, "End")
    // Three other cards: the slot after the last is 3.
    expect(grab).toMatchObject({ at: 3 })
    grab = moveGrab(layout, grab, "ArrowDown")
    expect(grab).toMatchObject({ at: 3 })
    expect(moveGrab(layout, grab, "Home")).toMatchObject({ at: 0 })
  })

  it("Right and Left go to the neighbouring column, empty or folded included, keeping the place or the end", () => {
    let grab = lift(layout, "a4")
    grab = moveGrab(layout, grab, "ArrowRight")
    expect(grab).toMatchObject({ to: "empty", at: 0 })
    grab = moveGrab(layout, grab, "ArrowRight")
    expect(grab).toMatchObject({ to: "doing", at: 0 })
    grab = moveGrab(layout, grab, "End")
    expect(grab).toMatchObject({ to: "doing", at: 2 })
    grab = moveGrab(layout, grab, "ArrowRight")
    // A folded column takes the card at its top.
    expect(grab).toMatchObject({ to: "folded", at: 0 })
    grab = moveGrab(layout, grab, "ArrowRight")
    expect(grab).toMatchObject({ to: "done", at: 0 })
    expect(moveGrab(layout, grab, "ArrowRight")).toMatchObject({ to: "done" })
    const back = moveGrab(layout, lift(layout, "a1"), "ArrowLeft")
    expect(back).toMatchObject({ to: "todo", at: 0 })
  })

  it("a drop at the same place moves nothing; elsewhere it does", () => {
    const grab = lift(layout, "b1")
    expect(grabMoves(grab)).toBe(false)
    const down = moveGrab(layout, grab, "ArrowDown")
    expect(grabMoves(down)).toBe(true)
    const dropped = dropGrab(down)
    expect(dropped).toMatchObject({ phase: "dropped", value: "b1", from: "doing", to: "doing", at: 1 })
    expect(grabMoves(dropped)).toBe(true)
  })

  it("cancel keeps where it came from; an idle grab ignores every step", () => {
    const cancelled = cancelGrab(moveGrab(layout, lift(layout, "a1"), "ArrowRight"))
    expect(cancelled).toEqual({ phase: "cancelled", value: "a1", from: "todo", index: 0 })
    expect(moveGrab(layout, IDLE, "ArrowDown")).toBe(IDLE)
    expect(dropGrab(IDLE)).toBe(IDLE)
    expect(cancelGrab(IDLE)).toBe(IDLE)
    expect(grabMoves(IDLE)).toBe(false)
  })

  it("the pointer aims a lifted card at a column and a place, clamped", () => {
    const grab = lift(layout, "a1")
    expect(aimGrab(layout, grab, "doing", 9)).toMatchObject({ to: "doing", at: 2 })
    expect(aimGrab(layout, grab, "folded", 4)).toMatchObject({ to: "folded", at: 0 })
    expect(aimGrab(layout, grab, "nowhere", 0)).toBe(grab)
  })

  it("moveValue applies a move to the layout", () => {
    expect(moveValue(layout, { value: "a1", to: "doing", index: 1 }).map((column) => column.values)).toEqual([
      ["a2", "a3", "a4"],
      [],
      ["b1", "a1", "b2"],
      ["c1"],
      ["d1", "d2", "d3"],
    ])
    expect(moveValue(layout, { value: "a1", to: "todo", index: 3 })[0].values).toEqual(["a2", "a3", "a4", "a1"])
    expect(moveValue(layout, { value: "d3", to: "done", index: 0 })[4].values).toEqual(["d3", "d1", "d2"])
  })
})

describe("the pointer", () => {
  const rects = [
    { top: 0, height: 60 },
    { top: 68, height: 60 },
    { top: 136, height: 80 },
  ]

  it("dropIndex counts the cards whose middle is above the pointer", () => {
    expect(dropIndex(-10, rects)).toBe(0)
    expect(dropIndex(29, rects)).toBe(0)
    expect(dropIndex(31, rects)).toBe(1)
    expect(dropIndex(99, rects)).toBe(2)
    expect(dropIndex(177, rects)).toBe(3)
    expect(dropIndex(500, rects)).toBe(3)
    expect(dropIndex(10, [])).toBe(0)
  })

  it("autoScroll asks nothing in the middle and more the deeper into the 48px edge", () => {
    const box = { left: 0, top: 0, right: 1000, bottom: 600 }
    expect(autoScroll({ x: 500, y: 300 }, box)).toEqual({ x: 0, y: 0 })
    const near = autoScroll({ x: 990, y: 300 }, box)
    const nearer = autoScroll({ x: 999, y: 300 }, box)
    expect(near.x).toBeGreaterThan(0)
    expect(nearer.x).toBeGreaterThan(near.x)
    expect(nearer.x).toBeLessThanOrEqual(16)
    expect(autoScroll({ x: 2, y: 300 }, box).x).toBeLessThan(0)
    expect(autoScroll({ x: 500, y: 590 }, box).y).toBeGreaterThan(0)
    expect(autoScroll({ x: 500, y: 5 }, box).y).toBeLessThan(0)
    expect(autoScroll({ x: 951, y: 300 }, box).x).toBe(0)
    expect(autoScroll({ x: 953, y: 300 }, box).x).toBeGreaterThan(0)
    // Past the side, as fast as it goes.
    expect(autoScroll({ x: 1200, y: 300 }, box).x).toBe(16)
    expect(autoScroll({ x: 1200, y: 300 }, box, 48, 24).x).toBe(24)
  })
})

describe("the limit and the words", () => {
  it("limitState is advisory: under, at or over; no limit is always under", () => {
    expect(limitState(4, 6)).toBe("under")
    expect(limitState(6, 6)).toBe("at")
    expect(limitState(7, 6)).toBe("over")
    expect(limitState(40)).toBe("under")
    expect(limitState(3, null)).toBe("under")
  })

  it("says each step in French and in English", () => {
    const fr = BOARD_WORDS.fr
    expect(fr.lifted("120 DTF tees", "En production", 2, 6)).toBe("120 DTF tees soulevée. En production, position 2 sur 6.")
    expect(fr.moved("À faire", 1, 4)).toBe("À faire, position 1 sur 4.")
    expect(fr.dropped("À faire", 1)).toBe("Déplacée vers À faire, position 1.")
    expect(fr.cancelled).toBe("Déplacement annulé.")
    expect(fr.instructions).toBe("Espace pour soulever, flèches pour déplacer, Espace pour déposer, Échap pour annuler. S pour changer de colonne.")
    expect(fr.count(4, 6)).toBe("4 commandes sur 6")
    expect(fr.count(1)).toBe("1 commande")
    expect(fr.full).toBe("Plein")
    expect(fr.empty).toBe("Aucune commande")
    expect([fr.moveTo, fr.toTop, fr.toBottom, fr.collapse]).toEqual(["Déplacer vers…", "En haut de la colonne", "En bas de la colonne", "Replier"])
    const en = BOARD_WORDS.en
    expect(en.lifted("120 DTF tees", "In production", 2, 6)).toBe("120 DTF tees lifted. In production, position 2 of 6.")
    expect(en.dropped("Ready", 1)).toBe("Moved to Ready, position 1.")
    expect(en.cancelled).toBe("Move cancelled.")
    expect(en.count(4, 6)).toBe("4 of 6 jobs")
    expect(en.full).toBe("Full")
    expect(en.moveTo).toBe("Move to…")
  })

  it("the language is the nearest lang: English when it starts with en, French otherwise", () => {
    const at = (lang: string | null) => ({ closest: () => (lang === null ? null : { getAttribute: () => lang }) })
    expect(boardLanguage(at("en-CA"))).toBe("en")
    expect(boardLanguage(at("fr-CA"))).toBe("fr")
    expect(boardLanguage(at(null))).toBe("fr")
    expect(boardLanguage(null)).toBe("fr")
  })
})
