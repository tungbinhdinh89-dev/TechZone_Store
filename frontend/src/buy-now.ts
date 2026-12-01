export type BuyNow = { productId: string; quantity: number }

export function readBuyNow(route: string): { selection: BuyNow | null; error: string } {
  const params = new URLSearchParams(route.split('?')[1] ?? '')
  if ([...params.keys()].some(key => /^(buyNow|quantity)\[/.test(key))) return { selection: null, error: 'Thông tin Mua ngay không hợp lệ. Vui lòng chọn lại sản phẩm và số lượng.' }
  if (!params.has('buyNow') && !params.has('quantity')) return { selection: null, error: '' }
  const productId = params.get('buyNow') ?? '', quantity = params.get('quantity') ?? ''
  if (params.getAll('buyNow').length !== 1 || params.getAll('quantity').length !== 1 || !/^[1-9][0-9]{0,17}$/.test(productId) || !/^[1-9][0-9]{0,4}$/.test(quantity) || Number(quantity) > 10000)
    return { selection: null, error: 'Thông tin Mua ngay không hợp lệ. Vui lòng chọn lại sản phẩm và số lượng.' }
  return { selection: { productId, quantity: Number(quantity) }, error: '' }
}

export function buyNowRoute(productId: string, quantity: number): string {
  return '/checkout?' + new URLSearchParams({ buyNow: productId, quantity: String(quantity) })
}
