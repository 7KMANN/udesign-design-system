import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { NavItem } from "@/components/ui/nav-item"
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet"

// A link in a Dialog or Sheet trigger or close: render would make it a button (role="button"), so
// each of these asChild is left as it was and reported.
export function PhoneNav({ path }: { path: string }) {
  return (
    <Sheet>
      <SheetContent side="left">
        <SheetTitle>Menu</SheetTitle>
        <nav>
          <SheetClose asChild>
            <Link href="/jobs" aria-current={path === "/jobs" ? "page" : undefined} className="data-[state=open]:underline">Jobs</Link>
          </SheetClose>
          <SheetClose asChild>
            <NavItem href="/clients" current={path === "/clients"}>Clients</NavItem>
          </SheetClose>
          {/* Nested: the Button is rewritten, the SheetClose around it is left. */}
          <SheetClose asChild>
            <Button asChild variant="ghost">
              <Link href="/quotes">Quotes</Link>
            </Button>
          </SheetClose>
        </nav>
        {/* A button stays a rewrite. */}
        <SheetClose asChild>
          <Button variant="outline">Close</Button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  )
}

export function HelpDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <a href="#help">Help</a>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Help</DialogTitle>
        <DialogClose asChild>
          <a href="/help">Read the guide</a>
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}
