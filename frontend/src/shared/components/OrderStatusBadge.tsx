import { Clock3, BadgeCheck, Truck, CheckCircle2, CircleX } from "lucide-react"
import { orderLabels, type OrderStatus } from "../types/store"

const icons = { pending: Clock3, confirmed: BadgeCheck, shipping: Truck, completed: CheckCircle2, cancelled: CircleX }

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const Icon = icons[status]
  return <span className="order-status-badge" data-status={status}><Icon size={17} aria-hidden="true" />{orderLabels[status]}</span>
}
