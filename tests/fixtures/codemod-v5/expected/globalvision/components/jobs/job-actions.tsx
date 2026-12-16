import Link from "next/link"
import { ChevronDown, ExternalLink } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

// Rewrite 1: an element with children; rewrite 5 needs no nativeButton on a Button.
export function JobLink({ code }: { code: string }) {
  return (
    <Button variant="ghost" render={<Link href={`/jobs/${code}`} />}>Open {code}</Button>
  )
}

export function CancelJob({ onConfirm, href }: { onConfirm: () => void; href?: string }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" className="data-[popup-open]:bg-muted" />}>
          Cancel the job
      </DialogTrigger>
      <DialogContent
        className={cn("sm:max-w-md", "data-[open]:animate-in data-[closed]:animate-out")}
        onEscapeKeyDown={(event) => event.preventDefault()}
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Cancel the job?</DialogTitle>
          <DialogDescription render={<div className="space-y-2" />}>
              <p>The client is told by email.</p>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          {/* A link in a Close: render would make it a button, so it is left and reported. */}
          <DialogClose asChild>
            <Link href="/jobs">Back to the jobs</Link>
          </DialogClose>
          <Button asChild={Boolean(href)} onClick={onConfirm}>
            {href ? <a href={href}>Cancel it</a> : "Cancel it"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// Rewrite 4: nested, inside out. The trigger's open state moves to data-[popup-open].
export function OpenInNewTab({ href }: { href: string }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button size="icon" variant="ghost" className="data-[state=delayed-open]:bg-muted" render={<a href={href} target="_blank" rel="noreferrer" />} />}>
            <ExternalLink />
      </TooltipTrigger>
      <TooltipContent>Open in a new tab</TooltipContent>
    </Tooltip>
  )
}

// Not a registry part yet: reported, left alone.
export function MoreMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost">
          More <ChevronDown className="group-data-[state=open]:rotate-180" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Duplicate</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
