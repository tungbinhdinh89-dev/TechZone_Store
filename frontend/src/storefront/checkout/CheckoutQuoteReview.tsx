import { Button } from '../../admin/ui/AdminControls'
import { money } from '../../shared/types/store'
import type { CheckoutQuote } from './checkout-quote'

export default function CheckoutQuoteReview({ current, previous, confirmed, onConfirm }: {
  current: CheckoutQuote; previous: Partial<CheckoutQuote> | null; confirmed: boolean; onConfirm: () => void
}) {
  return <section className="surface form-stack quote-review" role="alert">
    <h2>Báo giá đã cập nhật — vui lòng xác nhận lại</h2>
    <p>Giá, phí hoặc ưu đãi có thể đã thay đổi. Chưa có đơn mới được tạo.</p>
    <div className="quote-table"><table>
      <thead><tr><th scope="col">Nội dung</th><th scope="col">Trước</th><th scope="col">Hiện tại</th></tr></thead>
      <tbody>
        {current.items.map(item => {
          const old = previous?.items?.find(row => String(row.productId) === String(item.productId))
          return <tr key={item.productId}><th scope="row">{item.name} — SL {item.quantity}</th><td>{old ? money(Number(old.price)) : '—'}</td><td>{money(Number(item.price))}</td></tr>
        })}
        {([['subtotal','Tiền hàng'],['discount','Giảm giá'],['shipping','Phí giao hàng'],['total','Tổng thanh toán']] as const).map(([field,label]) =>
          <tr key={field}><th scope="row">{label}</th><td>{previous?.[field] !== undefined ? money(Number(previous[field])) : '—'}</td><td>{money(Number(current[field]))}</td></tr>)}
      </tbody>
    </table></div>
    {confirmed ? <p>Đã xác nhận báo giá mới. Bạn có thể đặt hàng bên dưới.</p> : <Button type="button" onClick={onConfirm}>Tôi xác nhận báo giá mới</Button>}
  </section>
}
