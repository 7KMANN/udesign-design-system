import { Badge as Tag } from "@/components/ui/badge"
import { Pressable } from "@/components/ui/pressable"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"

type Order = { id: string; title: string; href?: string; paid: boolean }

const renderLink = (order: Order) => <a href={`#commande-${order.id}`} />

// An alias import: Badge as Tag.
export function OrderTag({ order }: { order: Order }) {
  return (
    <Tag asChild tone="info">
      <a href={`#commande-${order.id}`}>{order.title}</a>
    </Tag>
  )
}

export function Cart({ orders }: { orders: Order[] }) {
  return (
    <Sheet>
      {/* A button stays a button: no nativeButton. */}
      <SheetTrigger asChild>
        <button type="button" className="data-[state=open]:font-semibold">Panier</button>
      </SheetTrigger>
      <SheetContent side="right" forceMount>
        <SheetTitle>Panier</SheetTitle>
        <ul>
          {orders.map((order) => (
            <li key={order.id}>
              {/* Rewrite 3: an expression. */}
              <Pressable asChild>{renderLink(order)}</Pressable>
              {/* A conditional child: reported. */}
              <Pressable asChild>{order.href ? <a href={order.href} /> : <span />}</Pressable>
              <Switch checked={order.paid} className="data-[state=checked]:bg-success data-[state=unchecked]:bg-muted" aria-label="Payée" />
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  )
}

// Rewrite 2: a self-closing child.
export function OrderSkeleton() {
  return (
    <ul>
      <Skeleton asChild>
        <li className="h-10" />
      </Skeleton>
    </ul>
  )
}
