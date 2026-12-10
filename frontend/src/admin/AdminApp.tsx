import usePortalFilter from "./hooks/usePortalFilter"
import AppLayout from "./layout/AdminLayout"
import ComponentCard from "./ui/tailadmin/upstream/ComponentCard"
import { Form } from "../shared/components/FormFields"
import { useState, type CSSProperties } from "react"
import ImageDropzone from "../shared/components/ImageDropzone"
import RichTextEditor from "./ui/RichTextEditor"
import { useRemoteList } from "../shared/state/useRemoteData"
import RemotePager from "../shared/components/RemotePager"
import OrderStatusBadge from "../shared/components/OrderStatusBadge"
import PasswordForm from "../storefront/account/PasswordForm"
import MemberEditor from "./features/members/MemberEditor"
import CategoryAdmin from "./features/categories/CategoryAdmin"
import CartAdmin from "./features/carts/CartAdmin"
import CouponAdmin from "./features/coupons/CouponAdmin"
import SitePresentationForm from "./features/presentation/SitePresentationForm"
import { Table, TableHeader, TableBody, TableRow, TableCell } from "./ui/AdminTable"
import {
  Button,
  IconButton,
  SelectField,
  Modal,
  Badge,
  Checkbox,
} from "./ui/AdminControls"
import { InputField, TextareaField } from "../shared/components/FormFields"
import {
  LayoutGrid,
  Package,
  ShoppingCart,
  Users,
  FileText,
  MessageCircle,
  Mail,
  HelpCircle,
  Settings,
  Image,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  LogOut,
  Plus,
  Search,
  Pencil,
  Trash2,
  Zap,
  BarChart3,
  ShieldCheck,
  LockKeyhole,
  UnlockKeyhole,
  KeyRound,
  Menu,
  DollarSign,
  Globe,
  Wrench,
  Percent,
} from "lucide-react"
import { useShop } from "../shared/state/shop-context"
import { usePreferences } from "../shared/state/preferences"
import { api } from "../shared/api/service"
import {
  cmsGroups,
  money,
  orderLabels,
  type CmsGroup,
  type Content,
  type Product,
  type User,
  type Order,
} from "../shared/types/store"
import { Empty, go, ProductImage, Title, categoryName } from "../shared/components/ui"
import { OrderCard } from "../storefront/StorePages"

type Section = "dashboard" | "products" | "categories" | "orders" | "carts" | "coupons" | "users" | "presentation" | CmsGroup
const contentIcons = {
  articles: FileText,
  comments: MessageCircle,
  contacts: Mail,
  faqs: HelpCircle,
  company: Globe,
  services: Wrench,
  pricing: DollarSign,
  settings: Settings,
  media: Image,
}
const contentStatusLabels = {
  published: "Đã xuất bản",
  pending: "Chờ duyệt",
  hidden: "Ẩn / Bản nháp",
  new: "Mới tiếp nhận",
  read: "Đã đọc",
  resolved: "Đã xử lý",
}
const emptyContent: Content = {
  id: "",
  title: "",
  body: "",
  extra: "",
  image: "",
  status: "published",
  createdAt: "",
}
const blankProduct: Product = {
  id: "",
  name: "",
  brand: "",
  category: "cpu",
  price: 0,
  oldPrice: 0,
  stock: 0,
  image: "",
  specs: [],
  featured: true,
}

function Dashboard({ navigate }: { navigate: (s: Section) => void }) {
  const { db } = useShop()
  const { t } = usePreferences()
  const [period, setPeriod] = useState<"today" | "7d" | "30d">("7d")
  const revenue = db.metrics.revenue
  const pending = db.metrics.pendingOrders
  const metrics = [
    {
      icon: DollarSign,
      title: t("admin.metricRevenue"),
      value: money(revenue),
      note: t("admin.metricRevenueNote"),
      section: "orders",
    },
    {
      icon: ShoppingCart,
      title: t("admin.metricOrders"),
      value: db.metrics.orders,
      note: `${pending} · ${t("admin.taskPendingOrders")}`,
      section: "orders",
    },
    {
      icon: Package,
      title: t("admin.metricProducts"),
      value: db.metrics.products,
      note: `${db.metrics.lowStock} · ${t("admin.taskLowStock")}`,
      section: "products",
    },
    {
      icon: Users,
      title: t("admin.metricMembers"),
      value: db.metrics.members,
      note: `${db.metrics.subscribers} newsletter`,
      section: "users",
    },
  ]
  const dayKey = (date: Date) =>
    [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-")
  const countForDate = (date: Date) =>
    db.metrics.days.find((entry) => entry.date === dayKey(date))?.count ?? 0
  const chartPoints =
    period === "today"
      ? (() => {
          const today = new Date()
          return [
            {
              label: `Hôm nay (${today.getDate()}/${today.getMonth() + 1})`,
              count: countForDate(today),
            },
          ]
        })()
      : period === "7d"
        ? Array.from({ length: 7 }, (_, i) => {
            const date = new Date()
            date.setDate(date.getDate() - (6 - i))
            return {
              label: `${date.getDate()}/${date.getMonth() + 1}`,
              count: countForDate(date),
            }
          })
        : Array.from({ length: 6 }, (_, bucket) => {
            let sum = 0
            const end = new Date()
            end.setDate(end.getDate() - (5 - bucket) * 5)
            const start = new Date(end)
            start.setDate(end.getDate() - 4)
            for (let offset = 0; offset < 5; offset++) {
              const d = new Date(start)
              d.setDate(start.getDate() + offset)
              sum += countForDate(d)
            }
            return {
              label: `${start.getDate()}/${start.getMonth() + 1}–${end.getDate()}/${end.getMonth() + 1}`,
              count: sum,
            }
          })
  const maxCount = Math.max(1, ...chartPoints.map((p) => p.count))
  const periodTotal = chartPoints.reduce((acc, p) => acc + p.count, 0)
  const periodDesc =
    period === "today"
      ? `Hôm nay · ${periodTotal} đơn hàng`
      : period === "7d"
        ? `7 ngày gần nhất · ${periodTotal} đơn hàng`
        : `30 ngày gần nhất · ${periodTotal} đơn hàng`
  return (
    <>
      <div className="admin-welcome">
        <div>
          <span className="eyebrow">{t("admin.dashEyebrow")}</span>
          <h1>
            {t("admin.dashTitle")}
          </h1>
          <p className="muted">
            {t("admin.dashSub")}
          </p>
        </div>
        <Button
          iconStart={<Plus size={16} />}
          onClick={() => navigate("products")}
        >
          {t("admin.manageProducts")}
        </Button>
      </div>
      <div className="metric-grid">
        {metrics.map(({ icon: Icon, title, value, note, section }) => (
          <Button
            key={title}
            variant="subtle"
            className="metric-card"
            onClick={() => navigate(section as Section)}
          >
            <span className="metric-top">
              {title}
              <Icon size={16} strokeWidth={1.6} />
            </span>
            <strong>{value}</strong>
            <span className="muted">{note}</span>
          </Button>
        ))}
      </div>
      <div className="dashboard-columns">
        <ComponentCard
          title={t("admin.chartTitle")}
          desc={periodDesc}
          headerAction={
            <div className="dashboard-period-tabs" role="group" aria-label="Khoảng thời gian biểu đồ">
              {(
                [
                  ["today", t("admin.periodToday")],
                  ["7d", t("admin.period7d")],
                  ["30d", t("admin.period30d")],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={period === id ? "is-active" : ""}
                  aria-pressed={period === id}
                  onClick={() => setPeriod(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          }
        >
          <div className={`bar-chart ${period === "today" ? "bar-chart-single" : ""}`}>
            {chartPoints.map((point, i) => (
              <div className="chart-column" key={i}>
                <span className={point.count > 0 ? "chart-value is-nonzero" : "chart-value"}>
                  {point.count}
                </span>
                <div className="chart-bar-track">
                  <div
                    className={`chart-bar ${point.count > 0 ? "is-active" : "is-empty"}`}
                    style={
                      {
                        "--bar-height": point.count > 0 ? `${Math.max(12, (point.count / maxCount) * 100)}%` : "3px",
                      } as CSSProperties
                    }
                  />
                </div>
                <span className="chart-label">{point.label}</span>
              </div>
            ))}
          </div>
          {periodTotal === 0 && (
            <p className="chart-caption">
              Chưa có đơn hàng trong khoảng thời gian đã chọn.
            </p>
          )}
        </ComponentCard>
        <ComponentCard title={t("admin.tasksTitle")}>
          {[
            {
              title: t("admin.taskPendingOrders"),
              count: pending,
              section: "orders",
            },
            {
              title: t("admin.taskUnreadContacts"),
              count: db.metrics.unreadContacts,
              section: "contacts",
            },
            {
              title: t("admin.taskLowStock"),
              count: db.metrics.lowStock,
              section: "products",
            },
          ].map((item) => (
            <Button
              key={item.title}
              className="task-row"
              variant="subtle"
              onClick={() => navigate(item.section as Section)}
            >
              <span>{item.title}</span>
              <Badge
                label={String(item.count)}
                variant={item.count ? "warning" : "secondary"}
              />
              <ArrowRight size={16} />
            </Button>
          ))}
          <div className="admin-data-note">
            <ShieldCheck size={22} />
            <strong>Báo cáo hoạt động cửa hàng</strong>
            <p>Thống kê được cập nhật từ hoạt động thực tế của cửa hàng.</p>
          </div>
        </ComponentCard>
      </div>
      <section className="surface">
        <Title
          action={
            <Button variant="subtle" onClick={() => navigate("orders")}>
              Xem tất cả <ArrowRight size={16} />
            </Button>
          }
        >
          Đơn hàng gần đây
        </Title>
        {db.orders.length ? (
          <div className="table-scroll">
            <Table className="data-table">
              <TableHeader>
                <TableRow>
                  <TableCell isHeader>Mã đơn</TableCell>
                  <TableCell isHeader>Khách hàng</TableCell>
                  <TableCell isHeader>Ngày đặt</TableCell>
                  <TableCell isHeader>Tổng tiền</TableCell>
                  <TableCell isHeader>Trạng thái</TableCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {db.orders.slice(0, 5).map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>{order.id}</TableCell>
                    <TableCell>{order.name}</TableCell>
                    <TableCell>
                      {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                    </TableCell>
                    <TableCell>{money(order.total)}</TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <Empty
            title="Sẵn sàng cho đơn hàng đầu tiên"
            body="Đơn hàng mới sẽ xuất hiện tại đây."
            action={
              <Button variant="neutral" onClick={() => go("/products")}>
                Đến cửa hàng <ArrowUpRight size={16} />
              </Button>
            }
          />
        )}
      </section>
    </>
  )
}
function Products() {
  const { db, act, busy } = useShop()
  const categoryList = useRemoteList<{id: number; slug: string; name: string}>("categories", {admin:1,perPage:100})
  const categories = categoryList.items.length ? categoryList.items.map(c => ({ id:c.slug,short:c.name })) : db.categories
  const [page, setPage] = usePortalFilter("page",1)
  const [query, setQuery] = usePortalFilter("q","")
  const [category, setCategory] = usePortalFilter("category","")
  const [status, setStatus] = usePortalFilter("status","")
  const [editing, setEditing] = useState<Product | null>(null)
  const [discounting, setDiscounting] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState<Product | null>(null)
  const remote = useRemoteList<Product>("products", {
    admin: 1,
    q: query,
    category,
    status,
    page,
  })
  const products = remote.items
  function field<K extends keyof Product>(key: K, value: Product[K]) {
    setEditing((p) => (p ? { ...p, [key]: value } : null))
  }
  function applyDiscountPercent(target: Product, pct: number): Product {
    const clean = Math.max(0, Math.min(95, Number.isFinite(pct) ? pct : 0))
    const base = target.oldPrice > target.price ? target.oldPrice : (target.oldPrice || target.price)
    if (clean === 0) {
      return { ...target, price: base, oldPrice: base }
    }
    const discounted = Math.max(0, Math.round((base * (100 - clean)) / 100))
    return { ...target, oldPrice: base, price: discounted }
  }
  function discountPercentOf(p: Pick<Product, "price" | "oldPrice">): number {
    if (p.oldPrice <= p.price || p.oldPrice <= 0) return 0
    return Math.round((1 - p.price / p.oldPrice) * 100)
  }
  return (
    <>
      <Title
        sub="Quản lý thông tin, giá bán và tồn kho."
        action={
          <Button
            iconStart={<Plus size={16} />}
            onClick={() =>
              setEditing({ ...blankProduct, category: categories[0]?.id ?? "" })
            }
          >
            Thêm sản phẩm
          </Button>
        }
      >
        Sản phẩm <span className="muted">({remote.pagination.total})</span>
      </Title>
      <div className="surface">
        <div className="admin-toolbar">
          <InputField name="q" maxLength={100}
            aria-label="Tìm sản phẩm"
            placeholder="Tìm theo tên, thương hiệu..."
            value={query}
            onChange={(value) => {
              setQuery(value)
              setPage(1)
            }}
            prefix={<Search size={16} />}
          />
          <SelectField
            value={category}
            onChange={(value) => { setCategory(value); setPage(1) }}
            options={[
              { value: "", label: "Tất cả danh mục" },
              ...categories.map((c) => ({ value: c.id, label: c.short })),
            ]}
          />
          <SelectField aria-label="Lọc trạng thái sản phẩm" value={status} onChange={(value) => { setStatus(value); setPage(1) }} options={[{value:"",label:"Đang quản lý"},{value:"active",label:"Đang bán"},{value:"hidden",label:"Đang ẩn"},{value:"discontinued",label:"Ngừng bán / đã xóa"}]} />
        </div>
        <div className="table-scroll">
          <Table className="data-table">
            <TableHeader><TableRow>{["Sản phẩm", "Danh mục", "Giá bán", "Tồn kho", "Trạng thái", "Thao tác"].map(label => <TableCell key={label} isHeader>{label}</TableCell>)}</TableRow></TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="table-product">
                      <ProductImage product={p} />
                      <div>
                        <strong>{p.name}</strong>
                        <small>
                          {p.brand} · {p.sku || p.id}
                        </small>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{categories.find(c => c.id === p.category)?.short ?? categoryName(p.category)}</TableCell>
                  <TableCell>
                    <strong>{money(p.price)}</strong>
                    {p.oldPrice > p.price && (
                      <small className="product-discount-cell">
                        <del>{money(p.oldPrice)}</del>{" "}
                        <Badge label={`-${discountPercentOf(p)}%`} variant="danger" />
                      </small>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      label={String(p.stock)}
                      variant={
                        p.stock > 4 ? "success" : p.stock ? "warning" : "danger"
                      }
                    />
                  </TableCell>
                  <TableCell><Badge label={p.status === "hidden" ? "Đang ẩn" : p.status === "discontinued" ? "Ngừng bán" : "Đang bán"} variant={p.status === "active" ? "success" : "secondary"} /></TableCell>
                  <TableCell>
                    <div className="flex gap-md">
                      <IconButton
                        variant="subtle"
                        aria-label={`Giảm giá ${p.name}`}
                        title="Thiết lập giảm giá riêng"
                        icon={<Percent size={16} />}
                        onClick={() => setDiscounting(structuredClone(p))}
                      />
                      <IconButton
                        variant="subtle"
                        aria-label={`Sửa ${p.name}`}
                        icon={<Pencil size={16} />}
                        onClick={() => setEditing(structuredClone(p))}
                      />
                      <IconButton
                        variant="subtle"
                        aria-label={`Xóa ${p.name}`}
                        icon={<Trash2 size={16} />}
                        onClick={() => setDeleting(p)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!products.length && !remote.loading && !remote.error && (
            <Empty
              title="Không tìm thấy sản phẩm"
              body="Hãy thay đổi từ khóa hoặc danh mục."
            />
          )}
        </div>
      </div>
      <RemotePager
        pagination={remote.pagination}
        onPage={setPage}
        loading={remote.loading}
        error={remote.error} onRetry={remote.retry}
      />
      <Modal
        isOpen={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
        size="large"
        className="tz-modal"
      >
        {editing && (
          <Form validationAction={"admin-product-save"}
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault()
              void act(async () => {
                await api.saveProduct(editing)
                setEditing(null)
              }, "Đã lưu sản phẩm.")
            }}
          >
            <InputField name="name"
              label="Tên sản phẩm"
              required
              value={editing.name}
              onChange={(v) => field("name", v)}
            />
            <div className="form-two">
              <InputField name="sku" label="SKU" maxLength={80} value={editing.sku ?? ""} placeholder="Tự tạo nếu để trống" onChange={v => field("sku", v || undefined)} />
              <InputField name="slug" label="Slug đường dẫn" maxLength={220} value={editing.slug ?? ""} placeholder="Tự tạo nếu để trống" onChange={v => field("slug", v || undefined)} pattern="[a-z0-9]+(-[a-z0-9]+)*" />
            </div>
            <SelectField label="Trạng thái hiển thị" value={editing.status ?? "active"} onChange={v => field("status",v)} options={[{value:"active",label:"Đang bán"},{value:"hidden",label:"Ẩn khỏi cửa hàng"},{value:"discontinued",label:"Ngừng bán"}]} />
            <TextareaField name="description" label="Mô tả sản phẩm" maxLength={20000} value={editing.description ?? ""} onChange={v => field("description",v)} />
            <div className="form-two">
              <InputField name="brand"
                label="Thương hiệu"
                required
                value={editing.brand}
                onChange={(v) => field("brand", v)}
              />
              <SelectField
                label="Danh mục"
                value={editing.category}
                onChange={(v) => field("category", v)}
                options={categories.map((c) => ({
                  value: c.id,
                  label: c.short,
                }))}
              />
            </div>
            <div className="form-two">
              <InputField name="oldPrice"
                label="Giá gốc / Niêm yết (₫)"
                type="number"
                min={0}
                step={0.01}
                required
                value={String(editing.oldPrice)}
                onChange={(v) => field("oldPrice", Number(v))}
              />
              <InputField name="price"
                label="Giá bán sau giảm (₫)"
                type="number"
                min={0}
                step={0.01}
                required
                value={String(editing.price)}
                onChange={(v) => field("price", Number(v))}
              />
            </div>
            <div className="discount-helper-box">
              <div className="discount-presets">
                <span>Giảm giá nhanh:</span>
                {[0, 5, 10, 15, 20, 30].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    className={discountPercentOf(editing) === pct ? "is-active" : ""}
                    onClick={() => setEditing((prev) => (prev ? applyDiscountPercent(prev, pct) : null))}
                  >
                    {pct === 0 ? "Không giảm" : `-${pct}%`}
                  </button>
                ))}
              </div>
              {editing.oldPrice > editing.price && (
                <p className="fine">
                  Đang giảm <strong>{discountPercentOf(editing)}%</strong> (tiết kiệm{" "}
                  <strong>{money(editing.oldPrice - editing.price)}</strong>) · Tự động hiển thị ở mục Khuyến mãi.
                </p>
              )}
            </div>
            <InputField name="stock"
              label="Số lượng tồn kho"
              type="number"
              min={0}
              step={1}
              required
              value={String(editing.stock)}
              onChange={(v) => field("stock", Number(v))}
            />
            <InputField name="image"
              label="Đường dẫn hình ảnh"
              value={editing.image}
              onChange={(v) => field("image", v)}
              placeholder="Chọn ảnh tải lên bên dưới"
              readOnly
            />
            <ImageDropzone
              label="Tải ảnh sản phẩm"
              multiple
              disabled={busy}
              hint="JPG, PNG, WebP · Tối đa 12 ảnh sản phẩm (5 MB/ảnh)"
              onFiles={(files) => {
                if (files.length) void act(async () => {
                  const images = [...(editing.images ?? (editing.image ? [editing.image] : []))]
                  if (images.length + files.length > 12) throw new Error("Tối đa 12 ảnh sản phẩm.")
                  for (const file of files) images.push(await api.upload(file))
                  field("images", images)
                  if (!editing.image) field("image", images[0])
                })
              }}
            />
            {editing.image && <img src={editing.image} alt="Xem trước ảnh sản phẩm" className="cms-image-preview" />}
            <div className="cms-gallery">{(editing.images ?? (editing.image ? [editing.image] : [])).map(path => <div key={path}>
              <img src={path} alt="Ảnh sản phẩm" />
              <Button type="button" variant="subtle" onClick={() => field("image",path)}>{editing.image === path ? "Ảnh chính" : "Đặt làm ảnh chính"}</Button>
              <Button type="button" variant="subtle" onClick={() => { const images = (editing.images ?? [editing.image]).filter(value => value !== path); field("images",images); if (editing.image === path) field("image",images[0] ?? "") }}>Bỏ ảnh</Button>
            </div>)}</div>
            <TextareaField name="specs"
              label="Thông số (mỗi dòng một thông số)"
              value={editing.specs.join("\n")}
              onChange={(v) => field("specs", v.split("\n"))}
            />
            <Checkbox
              key={editing.id}
              defaultChecked={editing.featured}
              label="Hiển thị ở sản phẩm nổi bật"
              onChange={(v) => field("featured", v)}
            />
            <div className="form-actions">
              <Button
                type="button"
                variant="neutral"
                onClick={() => setEditing(null)}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={busy}>
                Lưu sản phẩm
              </Button>
            </div>
          </Form>
        )}
      </Modal>
      <Modal
        isOpen={!!discounting}
        onClose={() => setDiscounting(null)}
        title={`Giảm giá riêng · ${discounting?.name ?? ""}`}
        className="tz-modal"
      >
        {discounting && (
          <Form
            validationAction="admin-product-save"
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault()
              void act(async () => {
                await api.saveProduct(discounting)
                setDiscounting(null)
              }, discounting.oldPrice > discounting.price ? "Đã áp dụng giảm giá cho sản phẩm." : "Đã gỡ giảm giá sản phẩm.")
            }}
          >
            <div className="form-two">
              <InputField
                name="oldPrice"
                label="Giá gốc / Niêm yết (₫)"
                type="number"
                min={0}
                step={0.01}
                required
                value={String(discounting.oldPrice)}
                onChange={(v) => setDiscounting((prev) => (prev ? { ...prev, oldPrice: Number(v) } : null))}
              />
              <InputField
                name="discountPercent"
                label="Phần trăm giảm (%)"
                type="number"
                min={0}
                max={95}
                step={1}
                value={String(discountPercentOf(discounting))}
                onChange={(v) => setDiscounting((prev) => (prev ? applyDiscountPercent(prev, Number(v)) : null))}
              />
            </div>
            <div className="discount-helper-box">
              <div className="discount-presets">
                <span>Chọn nhanh:</span>
                {[0, 5, 10, 15, 20, 30, 50].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    className={discountPercentOf(discounting) === pct ? "is-active" : ""}
                    onClick={() => setDiscounting((prev) => (prev ? applyDiscountPercent(prev, pct) : null))}
                  >
                    {pct === 0 ? "Bỏ giảm" : `-${pct}%`}
                  </button>
                ))}
              </div>
              <InputField
                name="price"
                label="Giá bán sau giảm (₫)"
                type="number"
                min={0}
                step={0.01}
                required
                value={String(discounting.price)}
                onChange={(v) => setDiscounting((prev) => (prev ? { ...prev, price: Number(v) } : null))}
              />
              {discounting.oldPrice > discounting.price ? (
                <p className="fine">
                  Khách hàng tiết kiệm <strong>{money(discounting.oldPrice - discounting.price)}</strong> (-{discountPercentOf(discounting)}%). Sản phẩm sẽ tự động xuất hiện trong trang <strong>Khuyến mãi</strong>.
                </p>
              ) : (
                <p className="fine">Sản phẩm hiện đang bán theo giá gốc (không giảm giá).</p>
              )}
            </div>
            <div className="form-actions">
              <Button type="button" variant="neutral" onClick={() => setDiscounting(null)}>
                Hủy
              </Button>
              <Button type="submit" disabled={busy}>
                Lưu giảm giá
              </Button>
            </div>
          </Form>
        )}
      </Modal>
      <Modal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        title="Xóa sản phẩm?"
        className="tz-modal"
        footer={
          <>
            <Button variant="neutral" onClick={() => setDeleting(null)}>
              Giữ lại
            </Button>
            <Button
              disabled={busy}
              onClick={() =>
                void act(async () => {
                  await api.deleteProduct(deleting!.id)
                  setDeleting(null)
                }, "Đã xóa sản phẩm.")
              }
            >
              Xác nhận xóa
            </Button>
          </>
        }
      >
        <p>{deleting?.name}</p>
        <p className="muted">
          Sản phẩm sẽ chuyển sang ngừng bán và không còn hiển thị tại cửa hàng.
          Lịch sử đơn hàng được giữ nguyên; có thể khôi phục trong bộ lọc Ngừng bán.
        </p>
      </Modal>
    </>
  )
}
function Orders() {
  const { db } = useShop()
  const [status, setStatus] = usePortalFilter("status","")
  const [query, setQuery] = usePortalFilter("q","")
  const [page, setPage] = usePortalFilter("page",1)
  const remote = useRemoteList<Order>("orders", {
    admin: 1,
    q: query,
    status,
    page,
  })
  const orders = remote.items
  return (
    <>
      <Title sub="Xác nhận, giao hàng và theo dõi mọi đơn hàng.">
        Đơn hàng ({remote.pagination.total})
      </Title>
      <div className="surface admin-toolbar">
        <InputField name="q" maxLength={100}
          aria-label="Tìm đơn hàng"
          value={query}
          onChange={(value) => {
            setQuery(value)
            setPage(1)
          }}
          placeholder="Mã đơn, khách hàng, số điện thoại..."
          prefix={<Search size={16} />}
        />
        <SelectField
          value={status}
          onChange={(value) => {
            setStatus(value)
            setPage(1)
          }}
          options={[
            { value: "", label: "Tất cả trạng thái" },
            ...Object.entries(orderLabels).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
        />
      </div>
      <div className="form-stack">
        {orders.map((o) => (
          <OrderCard key={o.id} order={o} management />
        ))}
        {!orders.length && !remote.loading && !remote.error && (
          <Empty
            title="Chưa có đơn hàng phù hợp"
            body="Đơn mới từ cửa hàng sẽ tự động xuất hiện tại đây."
          />
        )}
      </div>
      <RemotePager
        pagination={remote.pagination}
        onPage={setPage}
        loading={remote.loading}
        error={remote.error} onRetry={remote.retry}
      />
    </>
  )
}
function UsersPage() {
  const [lockingMember,setLockingMember] = useState<User | null>(null)
  const [editingMember,setEditingMember] = useState<User | null>(null)
  const [deletingMember,setDeletingMember] = useState<User | null>(null)
  const [memberStatus,setMemberStatus] = usePortalFilter("status","")
  const [resetMember, setResetMember] = useState<string | null>(null)
  const { db, act, busy, user } = useShop()
  const [query, setQuery] = usePortalFilter("q","")
  const [page, setPage] = usePortalFilter("page",1)
  const remote = useRemoteList<User>("users", { admin: 1, q: query, page, status: memberStatus })
  return (
    <>
      <Title sub="Theo dõi thành viên và quản lý quyền truy cập.">
        Tài khoản ({remote.pagination.total})
      </Title>
      {editingMember && <MemberEditor key={editingMember.id} member={editingMember} onClose={() => setEditingMember(null)} />}
      <Modal isOpen={!!lockingMember} onClose={()=>{if(!busy)setLockingMember(null)}} title={lockingMember?.active?'Khóa tài khoản?':'Mở khóa tài khoản?'}>
        <p>{lockingMember?.active?'Các phiên đăng nhập của thành viên sẽ bị vô hiệu hóa.':'Thành viên có thể đăng nhập lại sau khi mở khóa.'} {lockingMember?.email}</p>
        <div className="form-actions"><Button variant="neutral" disabled={busy} onClick={()=>setLockingMember(null)}>Hủy</Button><Button disabled={busy} onClick={()=>void act(async()=>{await api.toggleUser(lockingMember!.id);setLockingMember(null)},'Đã cập nhật trạng thái tài khoản.')}>Xác nhận</Button></div>
      </Modal>
      <Modal isOpen={!!deletingMember} onClose={() => { if (!busy) setDeletingMember(null) }} title="Xóa tài khoản thành viên?" className="tz-modal">
        <p>Bạn đang xóa tài khoản <strong>{deletingMember?.name}</strong> ({deletingMember?.email}).</p>
        <p>Tài khoản sẽ bị vô hiệu hóa và không thể mở khóa bằng thao tác thông thường. Đơn hàng, thông tin nhận hàng và lịch sử giao dịch vẫn được giữ nguyên.</p>
        <div className="form-actions"><Button variant="neutral" disabled={busy} onClick={() => setDeletingMember(null)}>Hủy</Button><Button disabled={busy} onClick={() => void act(async () => { await api.deleteUser(deletingMember!.id); setDeletingMember(null) },"Đã xóa mềm tài khoản; lịch sử đơn hàng được giữ nguyên.")}>Xác nhận xóa</Button></div>
      </Modal>
      <Modal isOpen={!!resetMember} onClose={() => { if (!busy) setResetMember(null) }} title="Đặt lại mật khẩu thành viên">{resetMember && <><p className="muted">{remote.items.find(item => item.id === resetMember)?.email}</p><PasswordForm key={resetMember} memberId={resetMember} /></>}</Modal>
      <div className="surface">
        <div className="admin-toolbar">
          <InputField name="q" maxLength={100}
            aria-label="Tìm thành viên"
            value={query}
            onChange={(value) => {
              setQuery(value)
              setPage(1)
            }}
            prefix={<Search size={16} />}
            placeholder="Tìm tên hoặc email..."
          />
          <SelectField aria-label="Lọc trạng thái tài khoản" value={memberStatus} onChange={value=>{setMemberStatus(value);setPage(1)}} options={[{value:"",label:"Tất cả trạng thái"},{value:"active",label:"Đang hoạt động"},{value:"locked",label:"Đã khóa"},{value:"disabled",label:"Đã xóa"}]} />
        </div>
        <div className="table-scroll">
          <Table className="data-table">
            <TableHeader>
              <TableRow>
                <TableCell isHeader>Thành viên</TableCell>
                <TableCell isHeader>Vai trò</TableCell>
                <TableCell isHeader>Điện thoại</TableCell>
                <TableCell isHeader>Đơn hàng</TableCell>
                <TableCell isHeader>Trạng thái</TableCell>
                <TableCell isHeader>Thao tác</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {remote.items.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <strong>{u.name}</strong>
                    <small>{u.email}</small>
                  </TableCell>
                  <TableCell>
                    <Badge
                      label={u.role === "ADMIN" ? "Quản trị viên" : "Thành viên"}
                      variant={u.role === "ADMIN" ? "brand" : "secondary"}
                    />
                  </TableCell>
                  <TableCell>{u.phone || "—"}</TableCell>
                  <TableCell>{u.orderCount ?? 0}</TableCell>
                  <TableCell>
                    <Badge
                      label={u.status === "disabled" ? "Đã xóa" : u.active ? "Đang hoạt động" : "Đã khóa"}
                      variant={u.active ? "success" : "danger"}
                    />
                  </TableCell>
                  <TableCell>
                    {u.role === "MEMBER" ? <div className="member-actions">
                      <Button variant="neutral" size="small" className={u.active ? "ta-action-warning" : "ta-action-success"} iconStart={u.active ? <LockKeyhole size={16} /> : <UnlockKeyhole size={16} />} disabled={busy || u.status === "disabled"} onClick={() => setLockingMember(u)}>
                        {u.status === "disabled" ? "Đã xóa" : u.active ? "Khóa" : "Mở khóa"}
                      </Button>
                      <IconButton variant="subtle" className="ta-action-edit" title="Sửa thông tin" aria-label={`Sửa ${u.email}`} icon={<Pencil size={18} />} disabled={busy || u.status === "disabled"} onClick={() => setEditingMember(u)} />
                      <IconButton variant="subtle" className="ta-action-danger" title="Xóa thành viên" aria-label={`Xóa ${u.email}`} icon={<Trash2 size={18} />} disabled={busy || u.status === "disabled"} onClick={() => setDeletingMember(u)} />
                      {u.active && <IconButton variant="subtle" className="ta-action-password" title="Đặt lại mật khẩu" aria-label={`Đặt lại mật khẩu ${u.email}`} icon={<KeyRound size={18} />} disabled={busy} onClick={() => setResetMember(u.id)} />}
                    </div> : <span className="member-protected"><ShieldCheck size={16} /> {u.id === user?.id ? "Tài khoản của bạn" : "Tài khoản được bảo vệ"}</span>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {!remote.items.length&&!remote.loading&&!remote.error&&<p role="status">Không tìm thấy thành viên phù hợp.</p>}
        <p className="fine mt-xl">
          Chỉ có vai trò GUEST (chưa đăng nhập), MEMBER và ADMIN. Không có vai
          trò STAFF.
        </p>
      </div>
      <RemotePager
        pagination={remote.pagination}
        onPage={setPage}
        loading={remote.loading}
        error={remote.error} onRetry={remote.retry}
      />
    </>
  )
}
function ShippingSettings() {
  const { db, act, busy } = useShop()
  const [fee, setFee] = useState(String(db.shipping.fee))
  const [free, setFree] = useState(String(db.shipping.freeFrom))
  return (
    <Form validationAction={"admin-shipping"}
      className="surface form-stack shipping-settings"
      onSubmit={(e) => {
        e.preventDefault()
        void act(
          () => api.shipping(Number(fee), Number(free)),
          "Đã lưu cấu hình vận chuyển.",
        )
      }}
    >
      <Title sub="Ngưỡng miễn phí được tính sau khi trừ giảm giá.">
        Cấu hình vận chuyển
      </Title>
      <div className="form-two">
        <InputField name="fee"
          label="Phí giao hàng mặc định (₫)"
          type="number"
          min={0}
          required
          value={fee}
          onChange={setFee}
        />
        <InputField name="freeFrom"
          label="Miễn phí từ giá trị đơn (₫)"
          type="number"
          min={0}
          required
          value={free}
          onChange={setFree}
        />
      </div>
      <Button type="submit" disabled={busy}>
        Lưu cấu hình giao hàng
      </Button>
    </Form>
  )
}
function StoreContactSettings() {
  const { db, act, busy } = useShop()
  const p = db.presentation ?? {}
  const [phone, setPhone] = useState(p["setting-phone"] ?? "")
  const [email, setEmail] = useState(p["setting-email"] ?? "")
  const [address, setAddress] = useState(p["setting-address"] ?? "")
  const [hours, setHours] = useState(p["setting-hours"] ?? "")
  return (
    <Form
      validationAction="admin-presentation-save"
      className="surface form-stack"
      onSubmit={(e) => {
        e.preventDefault()
        void act(
          () =>
            api.savePresentation({
              "setting-phone": phone,
              "setting-email": email,
              "setting-address": address,
              "setting-hours": hours,
            }),
          "Đã lưu thông tin cửa hàng.",
        )
      }}
    >
      <Title sub="Thông tin liên hệ hiển thị ở thanh trên cùng, chân trang và trang Liên hệ.">
        Thông tin cửa hàng
      </Title>
      <div className="form-two">
        <InputField
          name="setting-phone"
          label="Số hotline"
          value={phone}
          onChange={setPhone}
          placeholder="1800 6868"
        />
        <InputField
          name="setting-email"
          label="Email hỗ trợ"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="hello@techzone.vn"
        />
      </div>
      <div className="form-two">
        <InputField
          name="setting-hours"
          label="Giờ làm việc"
          value={hours}
          onChange={setHours}
          placeholder="08:30 – 21:00, Thứ 2 – Chủ nhật"
        />
        <InputField
          name="setting-address"
          label="Địa chỉ cửa hàng"
          value={address}
          onChange={setAddress}
          placeholder="123 Nguyễn Văn Linh, Quận 7, TP. HCM"
        />
      </div>
      <div className="form-actions">
        <Button type="submit" disabled={busy}>
          Lưu thông tin cửa hàng
        </Button>
      </div>
    </Form>
  )
}
function PromoTimingSettings() {
  const { db, act, busy } = useShop()
  const existingHero = db.content.settings.find((entry) => entry.id === "hero-price")
  const existingSale = db.content.settings.find((entry) => entry.id === "sale-ends-at")
  const toLocalInput = (iso: string) => {
    const parsed = Date.parse(iso)
    if (!Number.isFinite(parsed)) return ""
    const d = new Date(parsed)
    const pad = (n: number) => String(n).padStart(2, "0")
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }
  const [heroPrice, setHeroPrice] = useState(existingHero?.body ?? "18990000")
  const [saleEnds, setSaleEnds] = useState(() => toLocalInput(existingSale?.body ?? ""))
  return (
    <Form
      validationAction="admin-content-save"
      className="surface form-stack"
      onSubmit={(e) => {
        e.preventDefault()
        void act(async () => {
          await api.saveContent("settings", {
            id: "hero-price",
            title: existingHero?.title || "Giá banner",
            body: String(Math.max(0, Number(heroPrice) || 0)),
            extra: "",
            image: "",
            status: "published",
            createdAt: existingHero?.createdAt || "",
          })
          if (saleEnds) {
            await api.saveContent("settings", {
              id: "sale-ends-at",
              title: existingSale?.title || "Thời điểm kết thúc ưu đãi",
              body: new Date(saleEnds).toISOString(),
              extra: "",
              image: "",
              status: "published",
              createdAt: existingSale?.createdAt || "",
            })
          }
        }, "Đã lưu cấu hình khuyến mãi trang chủ.")
      }}
    >
      <Title sub="Thiết lập giá nổi bật trên banner chính và đồng hồ đếm ngược khuyến mãi.">
        Khuyến mãi & Banner trang chủ
      </Title>
      <div className="form-two">
        <InputField
          name="heroPrice"
          label="Giá khởi điểm hiển thị trên banner (₫)"
          type="number"
          min={0}
          value={heroPrice}
          onChange={setHeroPrice}
        />
        <InputField
          name="saleEndsAt"
          label="Thời điểm kết thúc đồng hồ ưu đãi"
          type="datetime-local"
          value={saleEnds}
          onChange={setSaleEnds}
        />
      </div>
      <div className="form-actions">
        <Button type="submit" disabled={busy}>
          Lưu cấu hình khuyến mãi
        </Button>
      </div>
    </Form>
  )
}
function CMS({ group }: { group: CmsGroup }) {
  const { db, act, busy } = useShop()
  const [query, setQuery] = usePortalFilter("q","")
  const [status, setStatus] = usePortalFilter("status","")
  const [editing, setEditing] = useState<Content | null>(null)
  const [deleting, setDeleting] = useState<Content | null>(null)
  const [page, setPage] = usePortalFilter("page",1)
  const [settingsTab, setSettingsTab] = useState<"store" | "shipping" | "advanced">(() =>
    query || status || page > 1 ? "advanced" : "store",
  )
  const remote = useRemoteList<Content>(group, {
    admin: 1,
    q: query,
    status,
    page,
  })
  const records = remote.items
  const isInbox = group === "contacts" || group === "comments"
  function field<K extends keyof Content>(key: K, value: Content[K]) {
    setEditing((c) => (c ? { ...c, [key]: value } : null))
  }
  const extraLabels: Partial<Record<CmsGroup, string>> = {
    articles: "Chuyên mục",
    comments: "Mã bài viết",
    contacts: "Email liên hệ",
    company: "Địa chỉ cửa hàng",
    services: "Thông tin chi phí",
    pricing: "Giá dịch vụ (số tiền ₫)",
  }
  const showRawTable = group !== "settings" || settingsTab === "advanced"
  return (
    <>
      <Title
        sub={
          group === "settings"
            ? "Quản lý thông tin cửa hàng, phí vận chuyển và cấu hình hệ thống."
            : isInbox
              ? group === "comments" ? "Bình luận của thành viên tự động hiển thị. Xóa bình luận vi phạm khi cần." : "Xem nội dung và cập nhật trạng thái xử lý."
              : "Nội dung được đồng bộ trực tiếp với cửa hàng."
        }
        action={
          !isInbox && (
            <Button
              onClick={() => {
                if (group === "settings") setSettingsTab("advanced")
                setEditing({ ...emptyContent })
              }}
              iconStart={<Plus size={16} />}
            >
              Thêm {cmsGroups[group].toLowerCase()}
            </Button>
          )
        }
      >
        {cmsGroups[group]} ({remote.pagination.total})
      </Title>
      {group === "settings" && (
        <div className="presentation-tabs" role="tablist" aria-label="Nhóm cài đặt cửa hàng">
          {(
            [
              ["store", "Thông tin cửa hàng"],
              ["shipping", "Giao hàng & Khuyến mãi"],
              ["advanced", `Cấu hình nâng cao (${remote.pagination.total})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={settingsTab === id}
              onClick={() => setSettingsTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {group === "settings" && settingsTab === "store" && <StoreContactSettings />}
      {group === "settings" && settingsTab === "shipping" && (
        <>
          <ShippingSettings />
          <PromoTimingSettings />
        </>
      )}
      {showRawTable && <div className="surface">
        <div className="admin-toolbar">
          <InputField name="q" maxLength={100}
            aria-label="Tìm nội dung"
            value={query}
            onChange={(value) => {
              setQuery(value)
              setPage(1)
            }}
            prefix={<Search size={16} />}
            placeholder="Tìm trong nội dung..."
          />
          <SelectField
            value={status}
            onChange={(value) => {
              setStatus(value)
              setPage(1)
            }}
            options={[
              { value: "", label: "Tất cả trạng thái" },
              ...Object.entries(contentStatusLabels).filter(([value])=>group==="comments"?["published","hidden"].includes(value):group==="contacts"?["new","read","resolved"].includes(value):["articles","comments","company"].includes(group)?["published","pending","hidden"].includes(value):["published","hidden"].includes(value)).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />
        </div>
        {group === "media" ? (
          <div className="media-grid">
            {records.map((c) => (
              <article key={c.id}>
                <img src={c.image} alt={c.title} />
                <strong>{c.title}</strong>
                <p className="muted">{c.body}</p>
                <div className="flex gap-md">
                  <Button
                    variant="neutral"
                    size="small"
                    aria-label={`Chỉnh sửa ${c.title}`}
                    onClick={() => setEditing({ ...c })}
                  >
                    Chỉnh sửa
                  </Button>
                  <IconButton
                    variant="subtle"
                    aria-label={`Xóa ${c.title}`}
                    icon={<Trash2 size={16} />}
                    onClick={() => setDeleting(c)}
                  />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="table-scroll">
            <Table className="data-table">
              <TableHeader>
                <TableRow>
                  <TableCell isHeader>
                    {group === "contacts"
                      ? "Người gửi"
                      : group === "comments"
                        ? "Thành viên"
                        : "Tiêu đề"}
                  </TableCell>
                  <TableCell isHeader>Nội dung</TableCell>
                  <TableCell isHeader>Trạng thái</TableCell>
                  <TableCell isHeader>Thao tác</TableCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <strong>{c.title}</strong>
                      <small>
                        {group === "pricing"
                          ? money(Number(c.extra) || 0)
                          : c.extra}
                      </small>
                    </TableCell>
                    <TableCell>
                      <p className="cell-excerpt">{c.body}</p>
                    </TableCell>
                    <TableCell>
                      <Badge
                        label={contentStatusLabels[c.status]}
                        variant={
                          c.status === "published" || c.status === "resolved"
                            ? "success"
                            : c.status === "hidden"
                              ? "secondary"
                              : "warning"
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-md">
                        {group !== "comments" && <IconButton
                          variant="subtle"
                          aria-label={`Chỉnh sửa ${c.title}`}
                          icon={<Pencil size={16} />}
                          onClick={() => setEditing({ ...c })}
                        />}
                        {group === "contacts" && c.status === "new" && (
                          <Button
                            size="small"
                            variant="neutral"
                            disabled={busy}
                            onClick={() =>
                              void act(
                                () =>
                                  api.saveContent(group, {
                                    ...c,
                                    status: "resolved",
                                  }),
                                "Đã đánh dấu xử lý.",
                              )
                            }
                          >
                            Đã xử lý
                          </Button>
                        )}
                        <IconButton
                          variant="subtle"
                          aria-label={`Xóa ${c.title}`}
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
        )}
        {!records.length && !remote.loading && !remote.error && (
          <Empty
            title={isInbox ? "Hộp thư đang trống" : "Chưa có nội dung phù hợp"}
            body={
              isInbox
                ? "Yêu cầu mới từ cửa hàng sẽ xuất hiện tại đây."
                : "Tạo nội dung mới hoặc thay đổi bộ lọc."
            }
          />
        )}
      </div>}
      {showRawTable && <RemotePager
        pagination={remote.pagination}
        onPage={setPage}
        loading={remote.loading}
        error={remote.error} onRetry={remote.retry}
      />}
      <Modal
        isOpen={!!editing}
        onClose={() => setEditing(null)}
        title={`${
          editing?.id ? "Cập nhật" : "Thêm"
        } ${cmsGroups[group].toLowerCase()}`}
        size="large"
        className="tz-modal"
      >
        {editing && (
          <Form validationAction={"admin-content-save"}
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault()
              void act(async () => {
                await api.saveContent(group, editing)
                setEditing(null)
              }, "Đã lưu nội dung.")
            }}
          >
            <InputField name="title"
              label={
                isInbox ? "Người gửi" : group === "faqs" ? "Câu hỏi" : "Tiêu đề"
              }
              required
              value={editing.title}
              maxLength={group === "articles" ? 200 : undefined}
              onChange={(v) => field("title", v)}
            />
            {group === "articles" ? (
              <RichTextEditor
                name="body"
                label="Nội dung bài viết"
                required
                rows={9}
                value={editing.body}
                onChange={(v) => field("body", v)}
              />
            ) : (
              <TextareaField name="body"
                label={group === "faqs" ? "Câu trả lời" : "Nội dung"}
                required
                rows={7}
                value={editing.body}
                onChange={(v) => field("body", v)}
              />
            )}
            {group === "articles" && <>
              <TextareaField name="summary" label="Mô tả ngắn" description="Hiển thị ở danh sách và đầu bài viết; tối đa 3000 ký tự." maxLength={3000} value={editing.summary ?? ""} onChange={value=>field("summary",value)} />
              <InputField name="keywords" label="Từ khóa" description="Phân cách bằng dấu phẩy; tối đa 255 ký tự." maxLength={255} value={editing.keywords ?? ""} onChange={value=>field("keywords",value)} />
              <InputField name="seoTitle" label="Tiêu đề SEO" description="Tối đa 200 ký tự. Để trống dùng tiêu đề bài viết." maxLength={200} value={editing.seoTitle ?? ""} onChange={value=>field("seoTitle",value)} />
              <TextareaField name="metaDescription" label="Mô tả SEO" description="Tối đa 320 ký tự. Để trống dùng mô tả ngắn hoặc trích nội dung." maxLength={320} value={editing.metaDescription ?? ""} onChange={value=>field("metaDescription",value)} />
            </>}
            {extraLabels[group] && (
              <InputField name="extra"
                label={extraLabels[group]}
                type={group === "pricing" ? "number" : "text"}
                step={group === "pricing" ? 0.01 : undefined}
                min={group === "pricing" ? 0 : undefined}
                value={editing.extra}
                onChange={(v) => field("extra", v)}
              />
            )}
            {["articles", "media", "company", "services"].includes(group) && (
              <InputField name="image"
                label="Ảnh trên máy chủ"
                value={editing.image}
                onChange={(v) => field("image", v)}
                placeholder="Chọn ảnh tải lên bên dưới"
                readOnly
              />
            )}
            {["articles", "media", "company"].includes(group) && (
              <ImageDropzone
                label="Tải ảnh nội dung"
                disabled={busy}
                hint="Kéo thả hoặc chọn ảnh minh họa (JPG, PNG, WebP · Tối đa 5 MB)"
                onFiles={(files) => {
                  const file = files[0]
                  if (file)
                    void act(async () => field("image", await api.upload(file)))
                }}
              />
            )}
            <SelectField
              label="Trạng thái"
              value={editing.status}
              onChange={(v) => field("status", v as Content["status"])}
              options={Object.entries(contentStatusLabels)
                .filter(([value]) =>
                  group === "contacts"
                    ? ["new", "read", "resolved"].includes(value)
                    : ["articles", "comments", "company"].includes(group)
                      ? ["published", "pending", "hidden"].includes(value)
                      : ["published", "hidden"].includes(value),
                )
                .map(([value, label]) => ({ value, label }))}
            />
            <div className="form-actions">
              <Button
                type="button"
                variant="neutral"
                onClick={() => setEditing(null)}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={busy}>
                Lưu nội dung
              </Button>
            </div>
          </Form>
        )}
      </Modal>
      <Modal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        title="Xóa nội dung này?"
        className="tz-modal"
        footer={
          <>
            <Button variant="neutral" onClick={() => setDeleting(null)}>
              Giữ lại
            </Button>
            <Button
              disabled={busy}
              onClick={() =>
                void act(async () => {
                  await api.deleteContent(group, deleting!.id)
                  setDeleting(null)
                }, "Đã xóa nội dung.")
              }
            >
              Xác nhận xóa
            </Button>
          </>
        }
      >
        <p>{deleting?.title}</p>
        <p className="muted">Thao tác xóa không thể hoàn tác.</p>
      </Modal>
    </>
  )
}
export default function Admin({ route }: { route: string }) {
  const { user, setAuth } = useShop()
  const { t } = usePreferences()
  const initial = route.split("?")[0].split("/")[2] as Section | undefined
  const section: Section =
    initial &&
      (initial in cmsGroups ||
        ["products", "categories", "orders", "carts", "coupons", "users", "presentation", "dashboard"].includes(initial))
      ? initial
      : "dashboard"
  function navigate(next: Section) {
    go(`/admin/${next}`)
    window.scrollTo(0, 0)
  }
  if (user?.role !== "ADMIN")
    return (
      <main className="admin-locked">
        <div className="admin-locked-card">
          <span className="admin-locked-code">{user ? "403" : "401"}</span>
          <h1 className="text-title">
            {user ? t("admin.denied403Title") : t("admin.denied401Title")}
          </h1>
          <p className="muted">
            {user ? t("admin.denied403Body") : t("admin.denied401Body")}
          </p>
          <div className="admin-locked-actions">
            <Button onClick={() => go("/")}>
              <ArrowLeft size={16} /> {t("common.backHome")}
            </Button>
            <Button
              variant="neutral"
              onClick={() => {
                if (user) {
                  void api.logout().finally(() => setAuth(true))
                } else {
                  setAuth(true)
                }
              }}
            >
              {user ? t("admin.switchAccount") : t("admin.loginAdmin")}
            </Button>
          </div>
        </div>
      </main>
    )
  return <AppLayout section={section}>
    <div key={section} className="ta-page">
    {section === "dashboard" ? <Dashboard navigate={navigate}/> : section === "products" ? <Products/> : section === "categories" ? <CategoryAdmin/> : section === "orders" ? <Orders/> : section === "carts" ? <CartAdmin/> : section === "coupons" ? <CouponAdmin/> : section === "presentation" ? <SitePresentationForm/> : section === "users" ? <UsersPage/> : <CMS key={section} group={section}/>}
    </div>
  </AppLayout>
}
