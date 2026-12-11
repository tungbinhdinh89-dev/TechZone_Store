import usePortalFilter from "../../hooks/usePortalFilter"
import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Button, Modal, SelectField } from "../../ui/AdminControls"
import { InputField } from "../../../shared/components/FormFields"
import { useShop } from "../../../shared/state/shop-context"
import { useRemoteItem, useRemoteList } from "../../../shared/state/useRemoteData"
import { api } from "../../../shared/api/service"
import { money } from "../../../shared/types/store"
import { Title } from "../../../shared/components/ui"
import RemotePager from "../../../shared/components/RemotePager"
import { Table, TableHeader, TableRow, TableCell, TableBody } from "../../ui/AdminTable"

const labels = { unprocessed: "Chưa xử lý", processing: "Đang xử lý", processed: "Đã xử lý" }
type Status = keyof typeof labels
type Cart = { id: string; userId: string; owner: {name: string; email: string; status: string} | null; status: Status; version: number; lineCount: number; quantity: number; updatedAt: string; processedBy: string | null; processedAt: string | null }
type Detail = Cart & {subtotal: string; items: {productId: string; name: string; sku: string; quantity: number; price: string; subtotal: string; stock: number; status: string}[]}

function CartDetail({id,onClose}:{id:string;onClose:()=>void}) {
  const {act,busy}=useShop()
  const {item,error}=useRemoteItem<Detail>("carts",id)
  const next: Record<Status,Status[]> = {unprocessed:["processing"],processing:["processed","unprocessed"],processed:["unprocessed"]}
  return <Modal isOpen onClose={onClose} title={`Giỏ hàng #${id}`} size="large" className="tz-modal">
    {error ? <p role="alert">{error}</p> : !item ? <div className="ta-inline-spin" role="status"><Loader2 size={16} className="ta-spin" aria-hidden="true" /><span>Đang tải giỏ hàng…</span></div> : <div className="form-stack">
      <p><strong>{item.owner?.name || `Thành viên #${item.userId}`}</strong> · {item.owner?.email}</p>
      <p>Trạng thái: <strong>{labels[item.status]}</strong> · Phiên bản {item.version}</p>
      <p className="muted">Cập nhật: {new Date(item.updatedAt).toLocaleString("vi-VN")}{item.processedBy && ` · Admin #${item.processedBy}`}</p>
      <div className="table-scroll"><Table className="data-table">
        <TableHeader><TableRow>{["Sản phẩm / SKU","Số lượng","Giá hiện tại","Tạm tính","Tồn kho"].map(label=><TableCell key={label} isHeader>{label}</TableCell>)}</TableRow></TableHeader>
        <TableBody>{item.items.map(row=><TableRow key={row.productId}><TableCell><strong>{row.name}</strong><small>{row.sku}{row.status !== "active" ? " · Không đang bán" : ""}</small></TableCell><TableCell>{row.quantity}</TableCell><TableCell>{money(Number(row.price))}</TableCell><TableCell>{money(Number(row.subtotal))}</TableCell><TableCell>{row.stock}</TableCell></TableRow>)}</TableBody>
      </Table></div>
      {!item.lineCount && <p>Giỏ hàng trống hoặc đã được checkout.</p>}
      <strong>Tạm tính theo giá hiện tại: {money(Number(item.subtotal))}</strong>
      <p className="muted">Chưa gồm phí giao hàng/ưu đãi. Đổi trạng thái không tạo đơn hoặc thay đổi tồn kho. Member sửa giỏ sẽ đưa trạng thái về Chưa xử lý.</p>
      <div className="form-actions"><Button variant="neutral" disabled={busy} onClick={()=>void act(()=>api.refresh())}>Tải lại dữ liệu</Button>{next[item.status].map(status=><Button key={status} disabled={busy || !item.lineCount} onClick={()=>void act(()=>api.cartProcessing(item.id,status,item.version),"Đã cập nhật trạng thái giỏ hàng.")}>{status === "unprocessed" ? "Mở lại / Chưa xử lý" : labels[status]}</Button>)}</div>
    </div>}
  </Modal>
}

export default function CartAdmin() {
  const [page,setPage]=usePortalFilter("page",1),[query,setQuery]=usePortalFilter("q",""),[status,setStatus]=usePortalFilter("status",""),[selected,setSelected]=useState<string|null>(null)
  const remote=useRemoteList<Cart>("carts",{admin:1,q:query,status,page})
  return <>
    <Title sub="Giỏ hàng đã lưu của thành viên; không bao gồm giỏ Guest trong session.">Quản trị giỏ hàng</Title>
    <section className="surface">
      <div className="admin-toolbar"><InputField label="Tìm mã giỏ hoặc mã thành viên" value={query} maxLength={100} onChange={value=>{setQuery(value);setPage(1)}} /><SelectField aria-label="Lọc trạng thái giỏ" value={status} onChange={value=>{setStatus(value);setPage(1)}} options={[{value:"",label:"Tất cả trạng thái"},...Object.entries(labels).map(([value,label])=>({value,label}))]} /></div>
      <div className="table-scroll"><Table className="data-table">
        <TableHeader><TableRow>{["Mã giỏ","Thành viên","Dòng hàng / Số lượng","Trạng thái","Cập nhật","Thao tác"].map(label=><TableCell key={label} isHeader>{label}</TableCell>)}</TableRow></TableHeader>
        <TableBody>{remote.items.map(cart=><TableRow key={cart.id}><TableCell>#{cart.id}</TableCell><TableCell><strong>{cart.owner?.name || `#${cart.userId}`}</strong><small>{cart.owner?.email}</small><small>Mã thành viên: {cart.userId}</small></TableCell><TableCell>{cart.lineCount} / {cart.quantity}</TableCell><TableCell>{labels[cart.status]}{!cart.lineCount && <small>Giỏ trống</small>}</TableCell><TableCell>{new Date(cart.updatedAt).toLocaleString("vi-VN")}</TableCell><TableCell><Button variant="subtle" onClick={()=>setSelected(cart.id)}>Xem chi tiết</Button></TableCell></TableRow>)}</TableBody>
      </Table></div>
      {!remote.items.length && !remote.loading && !remote.error && <p>Không tìm thấy giỏ hàng phù hợp.</p>}
      <RemotePager pagination={remote.pagination} onPage={setPage} loading={remote.loading} error={remote.error} onRetry={remote.retry} />
    </section>
    {selected && <CartDetail key={selected} id={selected} onClose={()=>setSelected(null)} />}
  </>
}
