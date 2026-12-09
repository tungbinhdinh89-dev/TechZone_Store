import { useState } from "react"
import { Percent, Plus, Pencil, Trash2, Search, Power } from "lucide-react"
import { Form, InputField } from "../../../shared/components/FormFields"
import { useShop } from "../../../shared/state/shop-context"
import { api } from "../../../shared/api/service"
import { money } from "../../../shared/types/store"
import { Empty, Title } from "../../../shared/components/ui"
import { useRemoteList } from "../../../shared/state/useRemoteData"
import RemotePager from "../../../shared/components/RemotePager"
import usePortalFilter from "../../hooks/usePortalFilter"
import { Table, TableHeader, TableBody, TableRow, TableCell } from "../../ui/AdminTable"
import { Badge, Button, Checkbox, IconButton, Modal, SelectField } from "../../ui/AdminControls"

type CouponRecord = {
  id: string
  code: string
  basisPoints: number
  maxDiscount: string
  active: boolean
  createdAt: string
}

type CouponDraft = {
  id: string
  code: string
  percent: string
  maxDiscount: string
  active: boolean
}

const blankDraft: CouponDraft = {
  id: "",
  code: "",
  percent: "10",
  maxDiscount: "500000",
  active: true,
}

export default function CouponAdmin() {
  const { act, busy } = useShop()
  const [query, setQuery] = usePortalFilter("q", "")
  const [status, setStatus] = usePortalFilter("status", "")
  const [page, setPage] = usePortalFilter("page", 1)
  const [editing, setEditing] = useState<CouponDraft | null>(null)
  const [deleting, setDeleting] = useState<CouponRecord | null>(null)

  const remote = useRemoteList<CouponRecord>("coupons", {
    admin: 1,
    q: query,
    status,
    page,
  })
  const coupons = remote.items

  function openEdit(c: CouponRecord) {
    setEditing({
      id: c.id,
      code: c.code,
      percent: String(Number((c.basisPoints / 100).toFixed(2))),
      maxDiscount: String(Number(c.maxDiscount) || 0),
      active: c.active,
    })
  }

  return (
    <>
      <Title
        sub="Tạo mã giảm giá, thiết lập phần trăm chiết khấu và mức giảm tối đa cho đơn hàng."
        action={
          <Button
            iconStart={<Plus size={16} />}
            onClick={() => setEditing({ ...blankDraft })}
          >
            Tạo mã giảm giá
          </Button>
        }
      >
        Mã giảm giá & Chiết khấu ({remote.pagination.total})
      </Title>

      <div className="surface">
        <div className="admin-toolbar">
          <InputField
            name="q"
            maxLength={40}
            aria-label="Tìm mã giảm giá"
            value={query}
            onChange={(value) => {
              setQuery(value)
              setPage(1)
            }}
            prefix={<Search size={16} />}
            placeholder="Tìm theo mã coupon..."
          />
          <SelectField
            value={status}
            onChange={(value) => {
              setStatus(value)
              setPage(1)
            }}
            options={[
              { value: "", label: "Tất cả trạng thái" },
              { value: "active", label: "Đang áp dụng" },
              { value: "inactive", label: "Tạm ngừng" },
            ]}
          />
        </div>

        <div className="table-scroll">
          <Table className="data-table">
            <TableHeader>
              <TableRow>
                <TableCell isHeader>Mã giảm giá</TableCell>
                <TableCell isHeader>Chiết khấu</TableCell>
                <TableCell isHeader>Giảm tối đa</TableCell>
                <TableCell isHeader>Trạng thái</TableCell>
                <TableCell isHeader>Thao tác</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {coupons.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <strong>{c.code}</strong>
                    <small>Tạo ngày {new Date(c.createdAt).toLocaleDateString("vi-VN")}</small>
                  </TableCell>
                  <TableCell>
                    <Badge
                      label={`-${Number((c.basisPoints / 100).toFixed(2))}%`}
                      variant="brand"
                    />
                  </TableCell>
                  <TableCell>
                    <strong>{money(Number(c.maxDiscount) || 0)}</strong>
                  </TableCell>
                  <TableCell>
                    <Badge
                      label={c.active ? "Đang áp dụng" : "Tạm ngừng"}
                      variant={c.active ? "success" : "secondary"}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-md">
                      <IconButton
                        variant="subtle"
                        aria-label={c.active ? `Tạm ngừng ${c.code}` : `Kích hoạt ${c.code}`}
                        title={c.active ? "Tạm ngừng mã" : "Kích hoạt mã"}
                        icon={<Power size={16} />}
                        disabled={busy}
                        onClick={() =>
                          void act(
                            () =>
                              api.saveCoupon({
                                id: c.id,
                                code: c.code,
                                basisPoints: c.basisPoints,
                                maxDiscount: Number(c.maxDiscount) || 0,
                                active: !c.active,
                              }),
                            c.active ? "Đã tạm ngừng mã giảm giá." : "Đã kích hoạt mã giảm giá.",
                          )
                        }
                      />
                      <IconButton
                        variant="subtle"
                        aria-label={`Sửa ${c.code}`}
                        icon={<Pencil size={16} />}
                        onClick={() => openEdit(c)}
                      />
                      <IconButton
                        variant="subtle"
                        aria-label={`Xóa ${c.code}`}
                        icon={<Trash2 size={16} />}
                        onClick={() => setDeleting(c)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {!coupons.length && !remote.loading && !remote.error && (
          <Empty
            title="Chưa có mã giảm giá nào"
            body="Tạo mã coupon đầu tiên để khách hàng áp dụng khi thanh toán."
            action={
              <Button iconStart={<Percent size={16} />} onClick={() => setEditing({ ...blankDraft })}>
                Tạo mã giảm giá
              </Button>
            }
          />
        )}
      </div>

      <RemotePager
        pagination={remote.pagination}
        onPage={setPage}
        loading={remote.loading}
        error={remote.error}
        onRetry={remote.retry}
      />

      <Modal
        isOpen={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? `Chỉnh sửa mã ${editing.code}` : "Tạo mã giảm giá mới"}
        size="large"
        className="tz-modal"
      >
        {editing && (
          <Form
            validationAction="admin-coupon-save"
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault()
              const basisPoints = Math.round(Number(editing.percent) * 100)
              void act(async () => {
                await api.saveCoupon({
                  id: editing.id || undefined,
                  code: editing.code.trim().toUpperCase(),
                  basisPoints,
                  maxDiscount: Number(editing.maxDiscount) || 0,
                  active: editing.active,
                })
                setEditing(null)
              }, editing.id ? "Đã cập nhật mã giảm giá." : "Đã tạo mã giảm giá mới.")
            }}
          >
            <InputField
              name="code"
              label="Mã giảm giá (Coupon)"
              required
              maxLength={40}
              value={editing.code}
              onChange={(v) => setEditing({ ...editing, code: v.toUpperCase() })}
              placeholder="Ví dụ: TECHZONE10, SALE20"
              description="Chỉ gồm chữ in hoa, số, dấu gạch ngang (-) hoặc gạch dưới (_)."
            />
            <div className="form-two">
              <InputField
                name="basisPoints"
                label="Mức chiết khấu (%)"
                type="number"
                min={0.01}
                max={100}
                step={0.5}
                required
                value={editing.percent}
                onChange={(v) => setEditing({ ...editing, percent: v })}
                placeholder="10"
              />
              <InputField
                name="maxDiscount"
                label="Giảm tối đa (₫)"
                type="number"
                min={0}
                required
                value={editing.maxDiscount}
                onChange={(v) => setEditing({ ...editing, maxDiscount: v })}
                placeholder="500000"
              />
            </div>
            <Checkbox
              key={String(editing.active)}
              defaultChecked={editing.active}
              onChange={(checked) => setEditing({ ...editing, active: checked })}
              label="Kích hoạt mã giảm giá ngay"
            />
            <div className="form-actions">
              <Button type="button" variant="neutral" onClick={() => setEditing(null)}>
                Hủy
              </Button>
              <Button type="submit" disabled={busy}>
                Lưu mã giảm giá
              </Button>
            </div>
          </Form>
        )}
      </Modal>

      <Modal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        title="Xóa mã giảm giá?"
        className="tz-modal"
        footer={
          <>
            <Button variant="neutral" onClick={() => setDeleting(null)}>
              Hủy
            </Button>
            <Button
              disabled={busy}
              onClick={() =>
                void act(async () => {
                  await api.deleteCoupon(deleting!.id)
                  setDeleting(null)
                }, "Đã xóa mã giảm giá.")
              }
            >
              Xác nhận xóa
            </Button>
          </>
        }
      >
        <p>
          Mã giảm giá <strong>{deleting?.code}</strong> sẽ bị xóa khỏi hệ thống và không thể áp dụng cho đơn hàng mới.
        </p>
      </Modal>
    </>
  )
}
