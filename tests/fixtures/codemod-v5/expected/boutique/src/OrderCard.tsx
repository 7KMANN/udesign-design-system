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
    <Tag tone="info" render={<a href={`#commande-${order.id}`} />}>{order.title}</Tag>
  )
}

export function Cart({ orders }: { orders: Order[] }) {
  return (
    <Sheet>
      {/* A button stays a button: no nativeButton. */}
      <SheetTrigger render={<button type="button" className="data-[popup-open]:font-semibold" />}>Panier</SheetTrigger>
      <SheetContent side="right" forceMount>
        <SheetTitle>Panier</SheetTitle>
        <ul>
          {orders.map((order) => (
            <li key={order.id}>
              {/* Rewrite 3: an expression. */}
              <Pressable render={renderLink(order)} />
              {/* A conditional child: reported. */}
              <Pressable asChild>{order.href ? <a href={order.href} /> : <span />}</Pressable>
              <Switch checked={order.paid} className="data-[checked]:bg-success data-[unchecked]:bg-muted" aria-label="Payée" />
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
      <Skeleton render={<li className="h-10" />} />
    </ul>
  )
}
