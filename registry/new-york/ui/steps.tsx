import * as React from "react"

import { cn } from "@/lib/utils"

// Steps (wave 4, W4-25, Δ-208 proposed, under D-95): where someone stands in a short sequence they
// go through once, such as an order from the choice of articles to its approval. The React twin of
// ud-steps (D-74), with the same markup, so both read one stylesheet:
//
//   <ol class="ud-steps" aria-label="Étapes de la commande"><li>Articles</li>
//   <li aria-current="step">Tailles</li><li>Soumission</li></ol>
//
// - An ordered list; the current step carries aria-current="step", in ink at 600. The steps before
//   it are done and show lucide's check on the tag, the ones after it their number: a mark and a
//   weight, never a colour alone (ban 11). Never the accent (rule 5). Not a control: no state of its
//   own, no script, so it renders on a server.
// - A step is a link only where the person may go back to it: give it an href.
//
//   <Steps aria-label="Étapes de la commande" steps={["Articles", "Tailles", "Soumission"]} current={1} />

export interface Step {
  label: React.ReactNode
  /** Only where the person may go back to this step. */
  href?: string
}

export interface StepsProps extends Omit<React.OlHTMLAttributes<HTMLOListElement>, "children"> {
  /** The steps in order: their labels, or a label and the href of a step one may go back to. */
  steps: readonly (React.ReactNode | Step)[]
  /** The index of the current step; the steps before it are done. */
  current: number
}

const isStep = (step: React.ReactNode | Step): step is Step =>
  typeof step === "object" && step !== null && !React.isValidElement(step) && "label" in step

const Steps = React.forwardRef<HTMLOListElement, StepsProps>(({ className, current, steps, ...props }, ref) => (
  <ol ref={ref} data-slot="steps" className={cn("ud-steps", className)} {...props}>
    {steps.map((step, index) => {
      const label = isStep(step) ? step.label : step
      const href = isStep(step) ? step.href : undefined
      return (
        <li key={index} aria-current={index === current ? "step" : undefined}>
          {href ? <a href={href}>{label}</a> : label}
        </li>
      )
    })}
  </ol>
))
Steps.displayName = "Steps"

export { Steps }
