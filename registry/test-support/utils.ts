import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// The cn a product has: shadcn writes this lib/utils.ts into every application that installs the
// registry. The showcase and the tests use the same one, so a caller's class wins over a part's own
// as it does in a product. Under Tailwind 4 the order of the stylesheet no longer settles two
// conflicting utilities the way Tailwind 3's did, so a plain join drew some overrides wrongly.
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
