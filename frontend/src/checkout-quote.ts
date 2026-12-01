export type CheckoutQuote = {
  subtotal: string; discount: string; shipping: string; total: string; coupon: string; fingerprint: string
  items: { productId: string | number; name: string; sku: string; price: string; image: string; quantity: number }[]
  shippingSettings: { fee: string; freeFrom: string }
  promotion: { code: string; basis_points: number; max_discount: string } | null
}

export const checkoutConflicts = new Set([
  'CHECKOUT_PRICE_CHANGED', 'CHECKOUT_SHIPPING_CHANGED', 'CHECKOUT_PROMOTION_CHANGED',
  'CHECKOUT_QUOTE_CHANGED', 'CHECKOUT_CART_CHANGED', 'CHECKOUT_CART_EMPTY',
  'CHECKOUT_COUPON_INVALID', 'CHECKOUT_STOCK_CHANGED', 'CHECKOUT_PRODUCT_UNAVAILABLE',
])
