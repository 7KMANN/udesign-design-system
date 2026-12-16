// The ui folder: added again from the registry, never rewritten (unless --include-ui).
import { Slot } from "./slot"
import { Button as Base } from "@/components/ui/button"

export function Button({ asChild, ...props }: { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button"
  return <Comp {...props} />
}

export function Wrapped() {
  return (
    <Base asChild>
      <a href="/">Home</a>
    </Base>
  )
}
