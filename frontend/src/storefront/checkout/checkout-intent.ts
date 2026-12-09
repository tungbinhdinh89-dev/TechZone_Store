import type { CheckoutQuote } from './checkout-quote'
export type CheckoutValues = {
  name: string; phone: string; address: string; note: string; coupon: string
  buyNow?: { productId: string; quantity: number }; expectedTotal?: string
  expectedQuote?: string
  expectedPricing?: { subtotal: string; shipping: string; discount: string }
  cartItems?: { productId: string; quantity: number }[]
  idempotencyKey: string
}
export type CheckoutIntent = { userId: string; values: CheckoutValues; orderId?: string; refreshError?: string; quote?: CheckoutQuote }
const key = (userId: string) => `techzone.checkout.${userId}`

// Session-only recovery draft, scoped to the signed-in user. Never stores credentials.
export function readCheckoutIntent(userId: string): CheckoutIntent | null {
  const raw = sessionStorage.getItem(key(userId))
  if (!raw) return null
  const intent = JSON.parse(raw) as CheckoutIntent
  if (intent.userId !== userId || !/^[a-zA-Z0-9_-]{32,80}$/.test(intent.values?.idempotencyKey)) throw new Error('Không đọc được mã đặt hàng đang chờ. Vui lòng liên hệ cửa hàng để kiểm tra đơn.')
  return intent
}
export function saveCheckoutIntent(intent: CheckoutIntent) {
  // Persist before POST: if storage is unavailable, do not risk an unrecoverable write.
  sessionStorage.setItem(key(intent.userId), JSON.stringify(intent))
}
export function clearCheckoutIntent(userId: string) { sessionStorage.removeItem(key(userId)) }

// Keep uncertain submissions recoverable. A confirmed result belongs only to
// the current checkout visit, so browsing elsewhere starts a new purchase.
export function retireCompletedCheckoutIntent(userId: string, route: string): void {
  if (route.split('?')[0] === '/checkout') return
  const intent = readCheckoutIntent(userId)
  if (intent?.orderId) clearCheckoutIntent(userId)
}
