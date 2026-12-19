import * as React from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"

// v5.2.0 slice 4 (panels, tokens and static, ECH-527): the registry half of its findings. The static
// half is tests/component-css.test.mjs and tests/static-build.test.mjs; the browser half,
// tests/e2e/panels-polish.spec.ts.

// P-16: a dialog's own name outranks an error inside it. In operations DialogTitle is --text-h2 (16px),
// one step over the body; presentation keeps --text-h3 (20px). AlertTitle is the body size.
describe("a dialog's title and its alert's (P-16)", () => {
  it("DialogTitle takes --text-h2 in operations and keeps --text-h3 elsewhere", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Passer la commande</DialogTitle>
          <DialogDescription>Le fournisseur la reçoit tout de suite.</DialogDescription>
        </DialogContent>
      </Dialog>,
    )
    const title = screen.getByText("Passer la commande")
    expect(title.className).toContain("text-[length:var(--text-h3)]")
    expect(title.className).toContain("[:is([data-design=operations],.design-operations)_&]:text-[length:var(--text-h2)]")
  })

  it("AlertTitle is the body size, whatever it sits in", () => {
    render(
      <Alert tone="danger">
        <AlertTitle>L'action a échoué</AlertTitle>
        <AlertDescription>Le prix a changé.</AlertDescription>
      </Alert>,
    )
    expect(screen.getByText("L'action a échoué").className).toContain("text-[length:var(--text-body)]")
  })
})
