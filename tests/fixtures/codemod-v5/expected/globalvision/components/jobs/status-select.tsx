import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { StatusOption } from "./status-option"

const STATUSES = ["draft", "in-production", "ready"] as const

// The wrapper sees these items: a map of SelectItem.
export function StatusFilter({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-40 data-[popup-open]:ring-2" aria-label="Status">
        <SelectValue placeholder="Status" />
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map((status) => (
          <SelectItem key={status} value={status} className="data-[selected]:font-semibold not-data-[selected]:text-muted-foreground">
            {status}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

// A Select from a mapped component: the wrapper cannot see its items, so it is reported.
export function StatusPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label="Status">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" onCloseAutoFocus={(event) => event.preventDefault()}>
        {STATUSES.map((status) => (
          <StatusOption key={status} status={status} />
        ))}
      </SelectContent>
    </Select>
  )
}
