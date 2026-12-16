import { render, screen } from "@testing-library/react"
import { expect, it } from "vitest"

import { Cart } from "../src/OrderCard"

it("shows a paid order as checked", () => {
  render(<Cart orders={[{ id: "1", title: "Tuques", paid: true }]} />)
  expect(screen.getByRole("switch", { name: "Payée" })).toHaveAttribute("data-state", "checked")
})
