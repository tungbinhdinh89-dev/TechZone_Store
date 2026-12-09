import usePortalFilter from "../../hooks/usePortalFilter"
import { Form } from "../../../shared/components/FormFields"
import { useState } from "react"
import { Button, Modal, SelectField } from "../../ui/AdminControls"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { InputField } from "../../../shared/components/FormFields"
import { useShop } from "../../../shared/state/shop-context"
import { useRemoteList } from "../../../shared/state/useRemoteData"
import { api } from "../../../shared/api/service"
import { Title } from "../../../shared/components/ui"
import RemotePager from "../../../shared/components/RemotePager"
import { Table, TableHeader, TableBody, TableRow, TableCell } from "../../ui/AdminTable"

type CategoryRecord = { id: string; name: string; slug: string; short_name: string; detail: string; status: string; sort_order: number; productCount?: number }
const blank: CategoryRecord = { id: "", name: "", slug: "", short_name: "", detail: "", status: "active", sort_order: 0 }

export default function CategoryAdmin() {
  const { act, busy } = useShop()
  const [page, setPage] = usePortalFilter("page",1)
  const [query, setQuery] = usePortalFilter("q","")
  const [editing, setEditing] = useState<CategoryRecord | null>(null)
  const [deleting, setDeleting] = useState<CategoryRecord | null>(null)
  const remote = useRemoteList<CategoryRecord>("categories", { admin: 1, q: query, page })
  function field(key: keyof CategoryRecord, value: string | number) { setEditing(record => record ? { ...record, [key]: value } : null) }
  return <>
    <Title sub="Phân loại sản phẩm và quản lý hiển thị trên cửa hàng." action={<Button iconStart={<Plus size={16} />} onClick={() => setEditing({ ...blank })}>Thêm danh mục</Button>}>Danh mục sản phẩm</Title>
    <section className="surface">
      <InputField name="q" maxLength={100} label="Tìm danh mục" value={query} onChange={value => { setQuery(value); setPage(1) }} />
      <div className="table-scroll"><Table className="data-table">
        <TableHeader><TableRow>{["Danh mục", "Slug", "Sản phẩm", "Trạng thái", "Thứ tự", "Thao tác"].map(label => <TableCell key={label} isHeader>{label}</TableCell>)}</TableRow></TableHeader>
        <TableBody>{remote.items.map(record => <TableRow key={record.id}>
          <TableCell><strong>{record.name}</strong><small>{record.short_name}</small></TableCell>
          <TableCell>{record.slug}</TableCell><TableCell>{record.productCount}</TableCell>
          <TableCell>{record.status === "active" ? "Hiển thị" : "Đang ẩn"}</TableCell><TableCell>{record.sort_order}</TableCell>
          <TableCell><div className="flex gap-md"><Button variant="subtle" className="ta-action-edit" aria-label={`Sửa ${record.name}`} onClick={() => setEditing({ ...record })}><Pencil size={16} /></Button><Button variant="subtle" className="ta-action-danger" aria-label={`Xóa ${record.name}`} onClick={() => setDeleting(record)}><Trash2 size={16} /></Button></div></TableCell>
        </TableRow>)}</TableBody>
      </Table></div>
      {!remote.items.length && !remote.loading && !remote.error && <p>Không tìm thấy danh mục.</p>}
      <RemotePager pagination={remote.pagination} onPage={setPage} loading={remote.loading} error={remote.error} onRetry={remote.retry} />
    </section>
    <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "Sửa danh mục" : "Thêm danh mục"} className="tz-modal">
      {editing && <Form validationAction={"admin-category-save"} className="form-stack" onSubmit={event => {
        event.preventDefault()
        void act(async () => {

          await api.saveCategory(editing); setEditing(null)
        }, "Đã lưu danh mục.")
      }}>
        <InputField name="name" label="Tên danh mục" required minLength={2} maxLength={150} value={editing.name} onChange={v => field("name",v)} />
        <InputField name="slug" label="Slug" required maxLength={180} pattern="[a-z0-9]+(-[a-z0-9]+)*" description="Chữ thường, số và dấu gạch ngang. Đổi slug sẽ đổi đường dẫn bộ lọc." value={editing.slug} onChange={v => field("slug",v)} />
        <InputField name="short_name" label="Tên ngắn" maxLength={100} value={editing.short_name} onChange={v => field("short_name",v)} />
        <InputField name="detail" label="Mô tả ngắn" maxLength={255} value={editing.detail} onChange={v => field("detail",v)} />
        <InputField name="sort_order" label="Thứ tự" type="number" min={0} max={100000} step={1} required value={String(editing.sort_order)} onChange={v => field("sort_order",Number(v))} />
        <SelectField label="Trạng thái" value={editing.status} onChange={v => field("status",v)} options={[{value:"active",label:"Hiển thị"},{value:"hidden",label:"Ẩn"}]} />
        <Button type="submit" disabled={busy}>Lưu danh mục</Button>
      </Form>}
    </Modal>
    <Modal isOpen={!!deleting} onClose={() => setDeleting(null)} title="Xóa danh mục?" className="tz-modal">
      <p>Danh mục “{deleting?.name}” chỉ xóa được khi không chứa sản phẩm hoặc danh mục con. Bạn có thể ẩn danh mục để giữ dữ liệu.</p>
      <div className="form-actions"><Button variant="neutral" onClick={() => setDeleting(null)}>Hủy</Button><Button disabled={busy} onClick={() => void act(async () => { await api.deleteCategory(String(deleting!.id)); setDeleting(null) }, "Đã xóa danh mục.")}>Xác nhận xóa</Button></div>
    </Modal>
  </>
}
