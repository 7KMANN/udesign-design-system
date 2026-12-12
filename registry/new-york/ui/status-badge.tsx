import * as React from "react"

import { Badge, type BadgeProps, type UDesignTone } from "@/components/ui/badge"

export interface StatusBadgeProps extends Omit<BadgeProps, "tone"> {
  /** The status is still working: a Spinner before the word, or in the icon's place (W0-09). */
  busy?: boolean
  tone: UDesignTone
}

/**
 * A record's status in words and one tone (D-72): the tag by default, or variant="icon" for the
 * tone's fixed icon beside the word. The word carries the state; the tone and the icon's shape
 * only reinforce it (ban 11). No status takes an icon of its own: Badge picks one per tone.
 */
const StatusBadge = React.forwardRef<HTMLSpanElement, StatusBadgeProps>(({ busy = false, tone, ...props }, ref) => (
  <Badge ref={ref} busy={busy} tone={tone} {...props} />
))
StatusBadge.displayName = "StatusBadge"

export { StatusBadge }
