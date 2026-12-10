import { Button, SelectField, Modal, Badge, Checkbox } from "../admin/ui/AdminControls"
import { Form } from "../shared/components/FormFields"
import { currentRoute, withQuery, replaceRoute } from "../shared/utils/routing"
import { buyNowRoute, readBuyNow } from "./checkout/buy-now"
import { readCheckoutIntent, saveCheckoutIntent, clearCheckoutIntent, type CheckoutIntent } from "./checkout/checkout-intent"
import { ValidationError } from "../shared/api/validation"
import { checkoutConflicts } from "./checkout/checkout-quote"
import useCheckoutQuote from "./checkout/useCheckoutQuote"
import CheckoutQuoteReview from "./checkout/CheckoutQuoteReview"
import { useEffect, useRef, useState } from "react"
import { useRemoteList, useRemoteItem } from "../shared/state/useRemoteData"
import RemotePager from "../shared/components/RemotePager"
import PasswordForm from "./account/PasswordForm"
import AvatarForm from "./account/AvatarForm"
import OrderStatusBadge from "../shared/components/OrderStatusBadge"
import UserAvatar from "../shared/components/UserAvatar"
import {

  IconButton,



} from "@figma/astraui"
import { InputField, TextareaField } from "../shared/components/FormFields"
import {
  ArrowRight,
  ArrowLeft,
  Heart,
  ShieldCheck,
  Truck,
  ShoppingCart,
  Trash2,
  SlidersHorizontal,
  CheckCircle,
  XCircle,
  CreditCard,
  User,
  Package,
  LogOut,
  Search,
  ChevronRight,
  Check,
  Lock,
  Star,
  MessageCircle,
} from "lucide-react"
import { api } from "../shared/api/service"
import { useShop } from "../shared/state/shop-context"
import { usePreferences } from "../shared/state/preferences"
import {
  money,
  orderLabels,
  type Content,
  type Order,
  type OrderStatus,
  type Product,
} from "../shared/types/store"
import {
  Breadcrumb,
  Empty,
  go,
  NavLink,
  ProductCard,
  ProductImage,
  Quantity,
  Title,
  NavigationButton,
  categoryName,
} from "../shared/components/ui"

function Catalog({
  route,
  favorites = false,
}: {
  route: string
  favorites?: boolean
}) {
  const { db, act, sync } = useShop()
  const { t } = usePreferences()
  const params = new URLSearchParams(route.split("?")[1])
  const category = params.get('category') ?? ''
  const brand = params.get('brand') ?? ''
  const price = params.get('maxPrice')==='1999999.99'?'under2':params.get('minPrice')==='2000000'?'2to5':params.get('minPrice')==='5000000.01'?'over5':'all'
  const sort = params.get('sort') || 'featured'
  const query = params.get('q') ?? ''
  const inStock = params.get('stock') === '1'
  const [filtersOpen, setFiltersOpen] = useState(false)
  const filters = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!filtersOpen) return
    const previousOverflow = document.body.style.overflow
    const previousFocus = document.activeElement as HTMLElement | null
    document.body.style.overflow = "hidden"
    filters.current?.querySelector<HTMLElement>("button,input,select")?.focus()
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFiltersOpen(false)
      if (event.key === "Tab") {
        const nodes = Array.from(filters.current?.querySelectorAll<HTMLElement>("button:not(:disabled),input:not(:disabled),select:not(:disabled),a[href]") ?? [])
        const first = nodes[0], last = nodes.at(-1)
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
      }
    }
    document.addEventListener("keydown", keydown)
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", keydown); previousFocus?.focus() }
  }, [filtersOpen])
  const page = Number(params.get('page')||1)
  const liked = api.favorites(db)
  const categories = db.categories
  const brands = db.brands
  const remote = useRemoteList<Product>("products", {
    q: query,
    category,
    brand,
    page,
    perPage: 8,
    sort,
    stock: inStock ? 1 : undefined,
    sale: params.get('sale') === '1' ? 1 : undefined,
    favorites: favorites ? 1 : undefined,
    minPrice: params.get('minPrice') ?? undefined,
    maxPrice: params.get('maxPrice') ?? undefined,
  })
  const products = remote.items
  function reset() {
    go(route.split('?')[0])
  }
  function change(key: string, value: string) {
    go(withQuery(route,key==='price'?{minPrice:value==='2to5'?'2000000':value==='over5'?'5000000.01':null,maxPrice:value==='under2'?'1999999.99':value==='2to5'?'5000000':null,page:null}:{[key]:value,page:null}))
  }
  return (
    <main className="container page">
      <Breadcrumb name={favorites ? t("catalog.favoritesTitle") : t("nav.products")} />
      <div className="catalog-header">
        <h1>
          {favorites
            ? t("catalog.favoritesTitle")
            : category
              ? categories.find((c) => c.id === category)?.name
              : params.get("sale") === "1"
                ? t("catalog.saleTitle")
                : t("catalog.title")}
        </h1>
      </div>
      <div className="catalog-layout">
        {filtersOpen && <button className="filter-backdrop" type="button" aria-label="Đóng bộ lọc" tabIndex={-1} onClick={()=>setFiltersOpen(false)} />}
        <aside ref={filters} id="catalog-filters" aria-label="Bộ lọc sản phẩm" role={filtersOpen ? "dialog" : undefined} aria-modal={filtersOpen ? true : undefined} className={`filter-panel ${filtersOpen ? "filter-open" : ""}`}>
          <button type="button" className="filter-close" aria-label="Đóng bộ lọc sản phẩm" onClick={()=>setFiltersOpen(false)}>{t("common.close")} ✕</button>
          <div className="section-title">
            <strong className="flex items-center gap-md">
              <SlidersHorizontal size={17} /> {t("catalog.filters")}
            </strong>
            <Button size="small" variant="subtle" onClick={reset}>
              {t("common.reset")}
            </Button>
          </div>
          <SelectField
            label={t("catalog.priceRange")}
            value={price}
            onChange={(v) => change('price', v)}
            options={[
              { value: "all", label: t("catalog.priceAll") },
              { value: "under2", label: t("catalog.priceUnder2") },
              { value: "2to5", label: t("catalog.price2to5") },
              { value: "over5", label: t("catalog.priceOver5") },
            ]}
          />
          <SelectField
            label={t("catalog.brand")}
            value={brand}
            onChange={(v) => change('brand', v)}
            options={[
              { value: "", label: t("catalog.brandAll") },
              ...brands.map((b) => ({ value: b, label: b })),
            ]}
          />
          <Checkbox
            key={String(inStock)}
            defaultChecked={inStock}
            onChange={(v) => {
              change('stock',v?'1':'')
            }}
            label={t("catalog.inStockOnly")}
          />
          <details className="filter-group filter-categories" open>
            <summary><strong>{t("catalog.category")}</strong></summary>
            <div className="filter-category-list">
              <Button
                variant="subtle"
                className={!category ? "selected" : ""}
                onClick={() => change('category', "")}
              >
                {t("catalog.allProducts")}
              </Button>
              {categories.map((c) => (
                <Button
                  key={c.id}
                  variant="subtle"
                  className={category === c.id ? "selected" : ""}
                  onClick={() => change('category', c.id)}
                >
                  {c.short}
                  <ChevronRight size={13} />
                </Button>
              ))}
            </div>
          </details>
          <div className="filter-help">
            <HeadsetMessage />
            <strong>{t("catalog.needHelp")}</strong>
            <p>{t("catalog.helpDesc")}</p>
            <NavLink to="/contact">
              {t("catalog.contactUs")} <ArrowRight size={14} />
            </NavLink>
          </div>
          <Button className="filter-apply" onClick={()=>setFiltersOpen(false)}>{t("common.viewProducts")} ({remote.pagination.total})</Button>
        </aside>
        <section className="catalog-results">
          <div className="catalog-toolbar">
            <span>
              <strong>{remote.pagination.total}</strong> {t("catalog.matchingProducts")}
            </span>
            <Button
              variant="neutral"
              className="filter-toggle"
              aria-expanded={filtersOpen}
              aria-controls="catalog-filters"
              iconStart={<SlidersHorizontal size={16} />}
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              {t("catalog.filters")}
            </Button>
            <div className="catalog-search">
              <InputField name="q" maxLength={100}
                aria-label="Tìm trong danh mục"
                value={query}
                onChange={(v) => replaceRoute(withQuery(route,{q:v,page:null}))}
                prefix={<Search size={16} />}
                placeholder={t("catalog.searchPlaceholder")}
              />
            </div>
            <SelectField
              value={sort}
              onChange={v=>change('sort',v)}
              options={[
                { value: "featured", label: t("catalog.sortFeatured") },
                { value: "price-asc", label: t("catalog.sortPriceAsc") },
                { value: "price-desc", label: t("catalog.sortPriceDesc") },
                { value: "name", label: t("catalog.sortName") },
              ]}
            />
          </div>
          {(category || brand || price !== "all" || query || inStock) && (
            <div className="filter-tags">
              {category && (
                <Badge
                  label={categoryName(category)}
                  removable
                  onRemove={() => change('category', "")}
                  variant="brand"
                />
              )}
              {brand && (
                <Badge
                  label={brand}
                  removable
                  onRemove={() => change('brand', "")}
                />
              )}
              {price !== "all" && (
                <Badge
                  label={price === "under2" ? "Dưới 2 triệu" : price === "2to5" ? "2 – 5 triệu" : "Trên 5 triệu"}
                  removable
                  onRemove={() => change('price', "all")}
                />
              )}
              {inStock && (
                <Badge
                  label="Còn hàng"
                  removable
                  onRemove={() => change('stock', "")}
                />
              )}
              {query && (
                <Badge
                  label={`"${query}"`}
                  removable
                  onRemove={() => change('q', "")}
                />
              )}
            </div>
          )}
          {remote.error && <div role="alert"><p>{remote.error}</p><Button variant="neutral" onClick={remote.retry}>Thử lại</Button></div>}
          {remote.loading && <p role="status">Đang tải sản phẩm…</p>}
          {products.length ? (
            <>
              <div className="product-grid catalog-grid">
                {products.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    liked={liked.includes(p.id)}
                    add={() =>
                      void act(
                        () => api.addToCart(p.id),
                        "Đã thêm vào giỏ hàng.",
                      )
                    }
                    favorite={() => sync(() => api.favorite(p.id))}
                  />
                ))}
              </div>
              <RemotePager pagination={remote.pagination} onPage={value => go(withQuery(route, { page: value }))} loading={remote.loading} error={remote.error} onRetry={remote.retry} />
            </>
          ) : !remote.loading && !remote.error ? (
            <Empty
              title="Chưa tìm thấy sản phẩm"
              body="Thử thay đổi từ khóa hoặc bỏ bớt bộ lọc."
              action={<Button onClick={reset}>Xóa bộ lọc</Button>}
            />
          ) : null}
        </section>
      </div>
    </main>
  )
}
function HeadsetMessage() {
  return <ShoppingCart size={24} />
}
function ProductDetail({ id }: { id: string }) {
  const { db, user, setAuth, act, sync, busy } = useShop()
  const detail = useRemoteItem<Product>("products", id)
  const product = detail.item
  const [quantity, setQuantity] = useState(1)
  const [tab, setTab] = useState("specs")
  const [reviewPage, setReviewPage] = useState(1)
  const [rating, setRating] = useState(5)
  const [reviewBody, setReviewBody] = useState("")
  const reviews = useRemoteList<Content>(
    "comments",
    { productId: id, page: reviewPage, perPage: 6 },
    Boolean(product),
  )
  const ratedItems = reviews.items.filter((r) => typeof r.rating === "number" && r.rating >= 1)
  const averageRating = ratedItems.length
    ? (ratedItems.reduce((sum, r) => sum + (r.rating ?? 0), 0) / ratedItems.length).toFixed(1)
    : null
  if (!product)
    return (
      <main className="container page">
        <Empty
          title={detail.error || "Đang tải sản phẩm…"}
          body="Sản phẩm có thể đã ngừng kinh doanh."
          action={<NavLink to="/products">Xem sản phẩm khác</NavLink>}
        />
      </main>
    )
  const liked = api.favorites(db).includes(id)
  return (
    <main className="container page">
      <Breadcrumb name={product.name} />
      <div className="product-detail">
        <div className="detail-gallery">
          <Badge label="CHÍNH HÃNG 100%" variant="brand" />
          <ProductImage product={product} />
          {(product.images?.length ?? 0) > 1 && <div className="cms-gallery">{product.images!.map(path => <a key={path} href={path} target="_blank" rel="noreferrer" aria-label="Xem ảnh sản phẩm"><img src={path} alt={product.name} /></a>)}</div>}
          <p>
            <ShieldCheck size={16} /> Hình ảnh sản phẩm mang tính minh họa
          </p>
        </div>
        <div className="detail-summary">
          <NavLink to={`/products?category=${product.category}`}>
            {categoryName(product.category)} <ChevronRight size={13} />
          </NavLink>
          <h1 className="text-title">
            {product.name}
          </h1>
          <div className="detail-meta">
            <span>
              Thương hiệu: <strong>{product.brand}</strong>
            </span>
            <span>Mã SP: {product.id.toUpperCase()}</span>
            <span className={product.stock ? "text-success" : "text-danger"}>
              {product.stock ? `Còn ${product.stock} sản phẩm` : "Tạm hết hàng"}
            </span>
            {averageRating && (
              <span className="review-meta-rating">
                <Star size={14} fill="currentColor" /> {averageRating}/5 ({reviews.pagination.total} đánh giá)
              </span>
            )}
          </div>
          <div className="detail-price">
            <span>{money(product.price)}</span>
            {product.oldPrice > product.price && (
              <del>{money(product.oldPrice)}</del>
            )}
            <small>Đã bao gồm VAT</small>
          </div>
          <div className="detail-specs">
            {product.specs.map((spec) => (
              <span key={spec}>
                <Check size={15} />
                {spec}
              </span>
            ))}
          </div>
          <div className="detail-offer">
            <strong>
              <ZapIcon /> Đặc quyền tại TechZone
            </strong>
            <p>Tư vấn tương thích miễn phí · Bảo hành chính hãng</p>
            <p>
              {db.coupons
                .map(
                  (entry) =>
                    `${entry.code} · Giảm ${entry.basisPoints / 100}% · Tối đa ${money(entry.maxDiscount)}`,
                )
                .join(" · ")}
            </p>
          </div>
          <div className="detail-buy">
            <Quantity
              value={quantity}
              max={product.stock}
              change={setQuantity}
            />
            <Button
              disabled={busy || !product.stock}
              iconStart={<ShoppingCart size={18} />}
              onClick={() =>
                void act(
                  () => api.addToCart(id, quantity),
                  "Đã thêm sản phẩm vào giỏ.",
                )
              }
            >
              Thêm vào giỏ hàng
            </Button>
            <IconButton
              variant="neutral"
              aria-label="Yêu thích"
              onClick={() => sync(() => api.favorite(id))}
              icon={<Heart size={20} fill={liked ? "currentColor" : "none"} />}
            />
          </div>
          <NavigationButton
            variant="neutral"
            className="buy-now"
            disabled={busy || !product.stock}
            to={buyNowRoute(id, quantity)}
          >
            Mua ngay <ArrowRight size={16} />
          </NavigationButton>
          <div className="detail-benefits">
            <span>
              <Truck size={20} /> Giao hàng toàn quốc
            </span>
            <span>
              <ShieldCheck size={20} /> Bảo hành 36 tháng
            </span>
          </div>
        </div>
      </div>
      <section className="surface detail-description">
        <div className="tab-bar">
          {[
            ["specs", "Thông số kỹ thuật"],
            ["description", "Mô tả sản phẩm"],
            ["policy", "Chính sách bảo hành"],
          ].map(([key, title]) => (
            <Button
              key={key}
              variant="subtle"
              className={tab === key ? "selected" : ""}
              onClick={() => setTab(key)}
            >
              {title}
            </Button>
          ))}
        </div>
        {tab === "specs" ? (
          <div className="spec-table">
            {[
              ["Tên sản phẩm", product.name],
              ["Thương hiệu", product.brand],
              ["Danh mục", categoryName(product.category)],
              ...product.specs.map((spec, i) => [`Thông số ${i + 1}`, spec]),
              ["Bảo hành", "36 tháng chính hãng"],
            ].map(([label, value]) => (
              <div key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        ) : (
          <p className="prose">
            {tab === "description"
              ? product.description || "Mô tả sản phẩm đang được cập nhật."
              : "Bảo hành chính hãng 36 tháng theo điều kiện của nhà sản xuất. Hỗ trợ đổi sản phẩm lỗi kỹ thuật trong 7 ngày sau khi kiểm tra.\n\nVui lòng giữ hóa đơn, tem và số serial. Các trường hợp hư hỏng do tác động vật lý, vào nước hoặc tự ý sửa chữa không thuộc phạm vi bảo hành."}
          </p>
        )}
      </section>
      <section className="surface product-reviews" aria-label="Đánh giá và bình luận sản phẩm">
        <div className="review-header">
          <div>
            <h2 className="text-heading">Đánh giá &amp; bình luận sản phẩm</h2>
            <p className="muted">
              {reviews.pagination.total > 0
                ? `${reviews.pagination.total} đánh giá từ khách hàng${averageRating ? ` · Trung bình ${averageRating}/5 sao` : ""}`
                : "Chưa có đánh giá nào. Hãy là người đầu tiên chia sẻ trải nghiệm sử dụng."}
            </p>
          </div>
          {averageRating && (
            <div className="review-score-pill">
              <Star size={18} fill="currentColor" />
              <strong>{averageRating}</strong>
              <span>/ 5</span>
            </div>
          )}
        </div>
        {reviews.items.length > 0 && (
          <div className="review-list">
            {reviews.items.map((r) => (
              <article className="comment review-item" key={r.id}>
                <div className="review-item-head">
                  <strong>{r.title}</strong>
                  {typeof r.rating === "number" && r.rating > 0 && (
                    <span className="star-row" aria-label={`${r.rating} trên 5 sao`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={14}
                          fill={star <= (r.rating ?? 0) ? "currentColor" : "none"}
                        />
                      ))}
                    </span>
                  )}
                  <span className="muted">
                    {new Date(r.createdAt).toLocaleDateString("vi-VN")}
                  </span>
                </div>
                <p>{r.body}</p>
              </article>
            ))}
          </div>
        )}
        <RemotePager
          pagination={reviews.pagination}
          onPage={setReviewPage}
          queryKey="reviewPage"
          loading={reviews.loading}
          error={reviews.error}
          onRetry={reviews.retry}
        />
        {user ? (
          <Form
            validationAction="product-review"
            className="form-stack review-form"
            onSubmit={(e) => {
              e.preventDefault()
              void act(async () => {
                await api.reviewProduct(product.id, rating, reviewBody)
                setReviewBody("")
                setRating(5)
                setReviewPage(1)
              }, "Đã gửi đánh giá sản phẩm.")
            }}
          >
            <div className="star-picker-group">
              <span>Đánh giá của bạn:</span>
              <div className="star-picker" role="radiogroup" aria-label="Chọn số sao đánh giá">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={rating === star}
                    aria-label={`${star} sao`}
                    className={`star-btn ${star <= rating ? "is-filled" : ""}`}
                    onClick={() => setRating(star)}
                  >
                    <Star size={20} fill={star <= rating ? "currentColor" : "none"} />
                  </button>
                ))}
                <span className="fine">{rating} / 5 sao</span>
              </div>
            </div>
            <TextareaField
              name="body"
              label="Nhận xét về sản phẩm"
              required
              rows={3}
              value={reviewBody}
              onChange={setReviewBody}
              placeholder="Chia sẻ trải nghiệm thực tế về hiệu năng, độ ổn định, đóng gói..."
            />
            <Button
              type="submit"
              disabled={busy}
              iconStart={<MessageCircle size={16} />}
            >
              Gửi đánh giá
            </Button>
          </Form>
        ) : (
          <div className="comment-login">
            <p>Đăng nhập để viết đánh giá và bình luận về sản phẩm này.</p>
            <Button onClick={() => setAuth(true)}>Đăng nhập để đánh giá</Button>
          </div>
        )}
      </section>
      <section className="featured-section">
        <Title>Sản phẩm cùng danh mục</Title>
        <div className="product-grid">
          {db.products
            .filter((p) => p.id !== id && p.category === product.category)
            .slice(0, 5)
            .map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                liked={api.favorites(db).includes(p.id)}
                add={() =>
                  void act(() => api.addToCart(p.id), "Đã thêm vào giỏ.")
                }
                favorite={() => sync(() => api.favorite(p.id))}
              />
            ))}
        </div>
      </section>
    </main>
  )
}
function ZapIcon() {
  return <CheckCircle size={16} />
}
function PurchaseSteps({ step }: { step: 1 | 2 | 3 }) {
  const { t } = usePreferences()
  const steps = [
    { num: 1, label: t("step.cart") },
    { num: 2, label: t("step.checkout") },
    { num: 3, label: t("step.done") },
  ]
  return (
    <ol className="purchase-steps" aria-label="Tiến trình mua hàng">
      {steps.map(({ num, label }) => {
        const state = num < step ? "done" : num === step ? "current" : "upcoming"
        return (
          <li key={num} className={`purchase-step is-${state}`} aria-current={num === step ? "step" : undefined}>
            <span className="purchase-step-badge">
              {num < step ? <Check size={14} /> : num}
            </span>
            <span>{label}</span>
          </li>
        )
      })}
    </ol>
  )
}
function Cart() {
  const { db, sync, notify } = useShop()
  const { t } = usePreferences()
  const [coupon, setCoupon] = useState("")
  const [applied, setApplied] = useState("")
  const cart = api.cart(db)
  const quote = api.quote(applied, db)
  return (
    <main className="container page">
      <Breadcrumb name={t("cart.breadcrumb")} />
      <PurchaseSteps step={1} />
      <Title
        sub={`${cart.reduce((s, i) => s + i.quantity, 0)} ${t("cart.selectedSuffix")}`}
      >
        {t("cart.title")}
      </Title>
      {!cart.length ? (
        <Empty
          title={t("cart.emptyTitle")}
          body={t("cart.emptyBody")}
          action={
            <NavigationButton to={"/products"}>
              {t("common.viewProducts")} <ArrowRight size={16} />
            </NavigationButton>
          }
        />
      ) : (
        <div className="checkout-layout">
          <section className="surface cart-items">
            <div className="cart-table-head" aria-hidden="true">
              <span>{t("cart.colProduct")}</span>
              <span>{t("cart.colUnitPrice")}</span>
              <span>{t("cart.colQuantity")}</span>
              <span>{t("cart.colSubtotal")}</span>
              <span />
            </div>
            {cart.map((item) => {
              const p = db.products.find((p) => p.id === item.productId)
              if (!p) return null
              return (
                <div className="cart-item" key={item.productId}>
                  <div className="cart-product-col">
                    <ProductImage product={p} />
                    <div className="cart-item-info">
                      <NavLink className="cart-item-name" to={`/product/${p.id}`}>{p.name}</NavLink>
                      <span className="muted">
                        {p.brand} · {p.specs.slice(0, 2).join(" · ")}
                      </span>
                      <span className="cart-unit-mobile">{money(p.price)}</span>
                    </div>
                  </div>
                  <div className="cart-unit-price">{money(p.price)}</div>
                  <Quantity
                    value={item.quantity}
                    max={p.stock}
                    change={(v) => sync(() => api.setQuantity(p.id, v))}
                  />
                  <strong className="cart-line-total">
                    {money(p.price * item.quantity)}
                  </strong>
                  <IconButton
                    aria-label="Xóa sản phẩm"
                    icon={<Trash2 size={17} />}
                    variant="subtle"
                    onClick={() => sync(() => api.setQuantity(p.id, 0))}
                  />
                </div>
              )
            })}
            <NavLink to="/products">
              <ArrowLeft size={16} /> Tiếp tục mua sắm
            </NavLink>
          </section>
          <aside className="surface order-summary">
            <h2 className="text-heading">
              Thông tin đơn hàng
            </h2>
            <div className="coupon-form">
              <InputField name="coupon" maxLength={40}
                aria-label="Mã ưu đãi"
                value={coupon}
                onChange={setCoupon}
                placeholder="Mã giảm giá"
              />
              <Button
                variant="neutral"
                onClick={() => {
                  if (
                    !db.coupons.some(
                      (entry) => entry.code === coupon.trim().toUpperCase(),
                    )
                  ) {
                    notify(
                      "Mã ưu đãi không hợp lệ hoặc đã ngừng áp dụng.",
                      true,
                    )
                    setApplied("")
                  } else {
                    setApplied(coupon.trim().toUpperCase())
                    notify("Đã áp dụng ưu đãi.")
                  }
                }}
              >
                Áp dụng
              </Button>
            </div>
            <span className="fine">
              {db.coupons
                .map(
                  (entry) =>
                    `${entry.code} · Giảm ${entry.basisPoints / 100}% · Tối đa ${money(entry.maxDiscount)}`,
                )
                .join(" · ")}
            </span>
            <Summary quote={quote} />
            <p className="shipping-tip">
              <Truck size={17} />
              {quote.shipping
                ? `Mua thêm ${money(Math.max(0, db.shipping.freeFrom - quote.subtotal + quote.discount))} để miễn phí giao hàng`
                : "Đơn hàng được miễn phí vận chuyển!"}
            </p>
            <NavigationButton
              className="w-full"
              to={`/checkout?coupon=${applied}`}
              iconEnd={<ArrowRight size={16} />}
            >
              Tiến hành thanh toán
            </NavigationButton>
            <p className="summary-secure">
              <ShieldCheck size={15} /> Giao dịch an toàn · Thanh toán COD
            </p>
          </aside>
        </div>
      )}
    </main>
  )
}
function Summary({ quote }: { quote: ReturnType<typeof api.quote> }) {
  const { t } = usePreferences()
  return (
    <div className="summary-lines">
      <div>
        <span>{t("cart.subtotal")}</span>
        <strong>{money(quote.subtotal)}</strong>
      </div>
      <div>
        <span>{t("cart.discount")}</span>
        <strong className="text-success">
          {quote.discount ? "-" : ""}
          {money(quote.discount)}
        </strong>
      </div>
      <div>
        <span>{t("cart.shipping")}</span>
        <strong>{quote.shipping ? money(quote.shipping) : t("common.free")}</strong>
      </div>
      <div className="summary-total">
        <strong>{t("cart.total")}</strong>
        <strong>{money(quote.total)}</strong>
      </div>
      <p className="fine">{t("common.vatIncluded")}</p>
    </div>
  )
}
function Checkout({ route }: { route: string }) {
  const { user, act, busy, setAuth } = useShop()
  const requested = readBuyNow(route)
  const [recovery] = useState(() => {
    try { return { intent: user ? readCheckoutIntent(user.id) : null, error: "" } }
    catch { return { intent: null, error: "Không đọc được thông tin đặt hàng đang chờ. Vui lòng liên hệ cửa hàng kiểm tra trước khi mua lại." } }
  })
  const selection = recovery.intent ? recovery.intent.values.buyNow ?? null : requested.selection
  const selectionError = recovery.intent ? '' : requested.error
  const [name, setName] = useState(recovery.intent?.values.name ?? user?.name ?? "")
  const [phone, setPhone] = useState(recovery.intent?.values.phone ?? user?.phone ?? "")
  const [address, setAddress] = useState(recovery.intent?.values.address ?? user?.address ?? "")
  const [note, setNote] = useState(recovery.intent?.values.note ?? "")
  const [consentedQuote, setConsentedQuote] = useState<string | null>(null)
  const [intent, setIntent] = useState<CheckoutIntent | null>(recovery.intent)
  const [recovering, setRecovering] = useState(!!recovery.intent && !recovery.intent.orderId)
  const [success, setSuccess] = useState(recovery.intent?.orderId ?? "")
  const [refreshError, setRefreshError] = useState(recovery.intent?.refreshError ?? "")
  const routeCoupon = new URLSearchParams(route.split("?")[1]).get("coupon") ?? ""
  const [coupon, setCoupon] = useState(recovery.intent?.values.coupon ?? routeCoupon)
  const [previousRouteCoupon, setPreviousRouteCoupon] = useState(routeCoupon)
  useEffect(() => {
    if (previousRouteCoupon !== routeCoupon) {
      setPreviousRouteCoupon(routeCoupon); setCoupon(routeCoupon); setConsentedQuote(null)
    }
  }, [routeCoupon, previousRouteCoupon])
  const pricing = useCheckoutQuote(user?.id, selection, coupon, !selectionError)
  const consentKey = JSON.stringify([user?.id, selection?.productId ?? 'cart', selection?.quantity, routeCoupon, coupon, pricing.current?.fingerprint])
  const quoteReady = pricing.ready && previousRouteCoupon === routeCoupon
  const terms = quoteReady && consentedQuote === consentKey
  useEffect(() => {
    if (!quoteReady) setConsentedQuote(null)
  }, [quoteReady])
  const submitIntent = async (pendingIntent: CheckoutIntent) => {
    try {
      const result = await api.checkout(pendingIntent.values)
      setSuccess(result.id)
      setRefreshError(result.refreshError)
      try { saveCheckoutIntent({ ...pendingIntent, orderId: result.id, refreshError: result.refreshError }) }
      catch { /* The pending key remains safe to replay after reload. */ }
      // The member may have navigated away while POST/refresh was in flight.
      if (currentRoute().split('?')[0] !== '/checkout') {
        try { clearCheckoutIntent(pendingIntent.userId) } catch { /* Keep the server-confirmed result safe. */ }
      }
    } catch (error) {
      if (error instanceof ValidationError && checkoutConflicts.has(error.code)) {
        setConsentedQuote(null)
        clearCheckoutIntent(pendingIntent.userId); setIntent(null); setRecovering(false)
        // A structured checkout rejection has rolled back; never auto-submit a new price.
        await pricing.reload(true, pendingIntent.quote ?? { total: pendingIntent.values.expectedTotal })
        return
      }
      // Validation/price/stock rejection rolled back. Unknown transport/server results keep the exact intent.
      if (error instanceof ValidationError && !error.errors.idempotencyKey) {
        clearCheckoutIntent(pendingIntent.userId); setIntent(null); setRecovering(false)
      } else setRecovering(true)
      throw error
    }
  }
  const items = pricing.current?.items.map(item => ({ productId: String(item.productId), quantity: item.quantity })) ?? []
  const quote = { subtotal: Number(pricing.current?.subtotal ?? 0), discount: Number(pricing.current?.discount ?? 0), shipping: Number(pricing.current?.shipping ?? 0), total: Number(pricing.current?.total ?? 0) }
  if (success) {
    const confirmedTotal = Number(intent?.quote?.total ?? quote.total ?? 0)
    return (
      <main className="container page">
        <div className="checkout-success-wrap">
          <PurchaseSteps step={3} />
          <div className="checkout-success">
            <span className="checkout-success-icon" aria-hidden="true">
              <CheckCircle size={40} strokeWidth={1.7} />
            </span>
            <h1 className="text-title">
              Đặt hàng thành công!
            </h1>
            <p className="muted">
              Cảm ơn bạn đã mua sắm tại TechZone.
            </p>
            <div className="checkout-success-summary">
              <div>
                <span>Mã đơn hàng</span>
                <strong className="checkout-order-code">#{success}</strong>
              </div>
              {confirmedTotal > 0 && (
                <div>
                  <span>Tổng thanh toán</span>
                  <strong className="checkout-order-total">{money(confirmedTotal)}</strong>
                </div>
              )}
              <div>
                <span>Thanh toán</span>
                <strong>Khi nhận hàng (COD)</strong>
              </div>
              <div>
                <span>Trạng thái</span>
                <span className="order-status-badge" data-status="pending">Chờ xác nhận</span>
              </div>
            </div>
            <p className="fine">
              TechZone sẽ liên hệ với bạn để xác nhận đơn hàng trước khi giao.
            </p>
            {refreshError && <div role="alert"><p>{refreshError} Mã đơn đã được xác nhận; không cần đặt lại.</p><Button disabled={busy} onClick={() => void act(async () => { await api.refresh(); setRefreshError(""); if(intent)saveCheckoutIntent({...intent,orderId:success,refreshError:""}) })}>Thử tải lại dữ liệu</Button></div>}
            <div className="checkout-success-actions">
              <NavigationButton to={`/order/${success}`}>
                Xem chi tiết đơn hàng <ArrowRight size={16} />
              </NavigationButton>
              <Button variant="neutral" onClick={() => { if(user)clearCheckoutIntent(user.id); go('/products') }}>
                Tiếp tục mua sắm
              </Button>
            </div>
          </div>
        </div>
      </main>
    )
  }
  if (recovery.error) return <main className="container page"><p role="alert">{recovery.error}</p><NavLink to="/account?tab=orders">Kiểm tra đơn hàng của tôi</NavLink></main>
  if (intent && user && recovering) return <main className="container page"><section className="surface form-stack"><h1>Kiểm tra kết quả đặt hàng</h1><p role="alert">Chưa xác nhận được phản hồi đặt hàng trước. Thử lại bên dưới sẽ dùng cùng mã và nội dung; hệ thống chỉ lưu một đơn.</p><p>Người nhận: {intent.values.name}. {intent.values.buyNow ? `Mua ngay — số lượng ${intent.values.buyNow.quantity}` : 'Thanh toán giỏ hàng đã gửi.'}</p><Button disabled={busy} onClick={() => void act(() => submitIntent(intent))}>{busy ? 'Đang kiểm tra...' : 'Thử lại cùng đơn hàng'}</Button><NavLink to="/account?tab=orders">Đơn hàng của tôi</NavLink></section></main>
  if (selectionError)
    return <main className="container page"><Empty title={selectionError} body="Giỏ hàng hiện tại của bạn được giữ nguyên." action={<NavLink to="/products">Chọn lại sản phẩm</NavLink>} /></main>
  if (!user)
    return (
      <main className="container page">
        <Breadcrumb name="Thanh toán" />
        <Empty
          title="Đăng nhập để đặt hàng"
          body={selection ? "Đăng nhập để mua đúng sản phẩm và số lượng đã chọn. Giỏ hàng cũ không bị cộng thêm bởi Mua ngay." : "Giỏ hàng của bạn sẽ được giữ lại và chuyển vào tài khoản sau khi đăng nhập."}
          action={
            <Button onClick={() => setAuth(true)}>
              Đăng nhập / Đăng ký <ArrowRight size={16} />
            </Button>
          }
        />
      </main>
    )
  return (
    <main className="container page">
      <Breadcrumb name="Thanh toán" />
      <PurchaseSteps step={2} />
      <Title sub={selection ? "Mua ngay chỉ thanh toán sản phẩm đã chọn. Giỏ hàng cũ được giữ nguyên." : "Kiểm tra lại thông tin nhận hàng và xác nhận đơn."}>
        Hoàn tất đơn hàng
      </Title>
      <Form validationAction={selection ? "checkout-buy-now" : "checkout"}
        className="checkout-layout"
        onSubmit={(e) => {
          e.preventDefault()
          if (!terms || busy || !pricing.ready || !pricing.current) return
          void act(async () => {
            const pendingIntent: CheckoutIntent = { userId: user.id, quote: pricing.current!, values: {
              name,
              phone,
              address,
              note,
              coupon,
              ...(selection ? { buyNow: selection } : { cartItems: items }),
              expectedTotal: pricing.current!.total,
              expectedQuote: pricing.current!.fingerprint,
              expectedPricing: { subtotal: pricing.current!.subtotal, shipping: pricing.current!.shipping, discount: pricing.current!.discount },
              idempotencyKey: crypto.randomUUID(),
            } }
            saveCheckoutIntent(pendingIntent)
            setIntent(pendingIntent)
            await submitIntent(pendingIntent)
          })
        }}
      >
        <div className="form-stack">
          {pricing.loading && <p role="status">Đang tải báo giá mới nhất…</p>}
          {pricing.error && <section className="surface form-stack" role="alert">
            <h2>Chưa thể xác nhận báo giá</h2><p>{pricing.error}</p>
            <Button type="button" disabled={pricing.loading} onClick={() => { setConsentedQuote(null); void pricing.reload(true) }}>Thử tải lại báo giá</Button>
            {pricing.code === 'CHECKOUT_COUPON_INVALID' && <Button type="button" onClick={() => { setConsentedQuote(null); setCoupon('') }}>Bỏ mã ưu đãi và xem lại giá</Button>}
            {['CHECKOUT_STOCK_CHANGED','CHECKOUT_PRODUCT_UNAVAILABLE','CHECKOUT_CART_EMPTY'].includes(pricing.code) && <NavLink to={pricing.code === 'CHECKOUT_PRODUCT_UNAVAILABLE' ? '/products' : selection ? `/product/${selection.productId}` : '/cart'}>Điều chỉnh sản phẩm hoặc số lượng</NavLink>}
          </section>}
          {pricing.review && pricing.current && !pricing.loading && !pricing.error && <CheckoutQuoteReview current={pricing.current} previous={pricing.previous} confirmed={pricing.confirmed} onConfirm={() => { setConsentedQuote(null); pricing.confirm() }} />}
          <section className="surface form-stack">
            <h2 className="text-heading">
              01. Thông tin nhận hàng
            </h2>
            <InputField name="name"
              label="Họ và tên người nhận"
              required
              value={name}
              onChange={setName}
              placeholder={user.name}
              autoComplete="name"
            />
            <InputField name="phone"
              label="Số điện thoại"
              required
              type="tel"
              value={phone}
              onChange={setPhone}
              placeholder="0901 234 567"
              autoComplete="tel"
            />
            <TextareaField name="address"
              label="Địa chỉ giao hàng đầy đủ"
              required
              minLength={10}
              rows={3}
              value={address}
              onChange={setAddress}
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
              autoComplete="street-address"
            />
            <TextareaField name="note"
              label="Ghi chú (không bắt buộc)"
              value={note}
              onChange={setNote}
              placeholder="Lưu ý cho đơn hàng hoặc thời gian nhận hàng..."
            />
          </section>
          <section className="surface form-stack">
            <h2 className="text-heading">
              02. Phương thức thanh toán
            </h2>
            <div className="cod-option">
              <CheckCircle size={22} />
              <CreditCard size={26} />
              <div>
                <strong>Thanh toán khi nhận hàng (COD)</strong>
                <p className="muted">
                  Kiểm tra hàng trước khi thanh toán cho đơn vị vận chuyển.
                </p>
              </div>
            </div>
            <p className="fine">
              Đơn hàng được lưu để cửa hàng xác nhận. Thanh toán COD khi nhận
              hàng.
            </p>
          </section>
        </div>
        <aside className="surface order-summary">
          <h2 className="text-heading">
            Đơn hàng của bạn
          </h2>
          <div className="checkout-items">
            {(pricing.current?.items ?? []).map((item) => {
              return (
                <div key={item.productId}>
                  <img src={item.image} alt={item.name} width="64" height="64" />
                  <span>
                    {item.name}
                    <small>SL: {item.quantity}</small>
                  </span>
                  <strong>{money(Number(item.price) * item.quantity)}</strong>
                </div>
              )
            })}
          </div>
          {coupon && <Badge label={`Ưu đãi ${coupon}`} variant="success" />}
          <Summary quote={quote} />
          <Checkbox
            label="Tôi đồng ý với điều khoản mua hàng và chính sách giao hàng."
            checked={terms}
            disabled={busy || !quoteReady}
            onChange={checked => setConsentedQuote(checked && quoteReady ? consentKey : null)}
          />
          <NavLink to="/policies">Xem điều khoản mua hàng</NavLink>
          <Button
            type="submit"
            className="w-full"
            disabled={busy || !terms || !pricing.ready}
            iconEnd={<ArrowRight size={16} />}
          >
            {busy ? "Đang đặt hàng..." : "Xác nhận đặt hàng COD"}
          </Button>
          <p className="summary-secure">
            <ShieldCheck size={15} /> Thông tin được xử lý và lưu trên máy chủ
          </p>
        </aside>
      </Form>
    </main>
  )
}
export function OrderCard({
  order,
  management = false,
}: {
  order: Order
  management?: boolean
}) {
  const { act, busy } = useShop()
  const [cancel, setCancel] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const next: Partial<Record<OrderStatus, OrderStatus>> = {
    pending: "confirmed",
    confirmed: "shipping",
    shipping: "completed",
  }
  const canCancel =
    management && ["pending", "confirmed"].includes(order.status)
  return (
    <article className="order-card">
      <div className="order-header">
        <div>
          <strong>{order.number ?? order.id}</strong>
          <span>{new Date(order.createdAt).toLocaleString("vi-VN")}</span>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>
      {order.items.map((item) => (
        <div className="order-item" key={item.productId}>
          <ProductImage
            product={{ image: item.image, name: item.name, category: "" }}
          />
          <div>
            <strong>{item.name}</strong>
            <p className="muted">
              Số lượng: {item.quantity} · {money(item.price)}
            </p>
          </div>
          <strong>{money(item.price * item.quantity)}</strong>
        </div>
      ))}
      <div className="order-footer">
        <Button variant="subtle" onClick={() => setExpanded(!expanded)}>
          {expanded ? "Ẩn chi tiết" : "Chi tiết giao hàng"}{" "}
          <ChevronRight size={14} />
        </Button>
        <span>
          Tổng cộng: <strong>{money(order.total)}</strong>
        </span>
        {management && next[order.status] && (
          <Button
            size="small"
            className={`order-action order-action-${next[order.status]}`}
            iconStart={next[order.status] === "shipping" ? <Truck size={18} /> : <CheckCircle size={18} />}
            disabled={busy}
            onClick={() =>
              void act(
                () => api.orderStatus(order.id, next[order.status]!),
                "Đã cập nhật trạng thái đơn hàng.",
              )
            }
          >
            {next[order.status] === "confirmed" ? "Xác nhận đơn" : next[order.status] === "shipping" ? "Bắt đầu giao hàng" : "Xác nhận đã giao"}
          </Button>
        )}
        {canCancel && (
          <Button
            size="small"
            variant="neutral"
            className="order-action order-action-cancelled"
            iconStart={<XCircle size={18} />}
            onClick={() => setCancel(true)}
          >
            Hủy đơn hàng
          </Button>
        )}
      </div>
      {expanded && (
        <div className="order-details">
          <p>
            <strong>Người nhận:</strong> {order.name} · {order.phone}
          </p>
          <p>
            <strong>Địa chỉ:</strong> {order.address}
          </p>
          <p>
            <strong>Ghi chú:</strong> {order.note || "Không có"}
          </p>
          <p>
            Thanh toán COD · Tạm tính {money(order.subtotal)} · Giảm{" "}
            {money(order.discount)} · Giao hàng {money(order.shipping)}
          </p>
        </div>
      )}
      <Modal
        isOpen={cancel}
        onClose={() => setCancel(false)}
        title="Bạn muốn hủy đơn hàng?"
        className="tz-modal"
        footer={
          <>
            <Button variant="neutral" onClick={() => setCancel(false)}>
              Giữ đơn hàng
            </Button>
            <Button
              disabled={busy}
              onClick={() =>
                void act(async () => {
                  await api.orderStatus(order.id, "cancelled")
                  setCancel(false)
                }, "Đã hủy đơn hàng và hoàn lại tồn kho.")
              }
            >
              Xác nhận hủy
            </Button>
          </>
        }
      >
        <p>
          Đơn {order.id} sẽ được hủy. Các sản phẩm được hoàn lại kho và thao tác
          này không thể hoàn tác.
        </p>
      </Modal>
    </article>
  )
}
function AccountFavorites({ route }: { route: string }) {
  const { db, sync } = useShop()
  const page = Number(new URLSearchParams(route.split("?")[1]).get("page") ?? 1)
  const setPage = (page: number) => go(withQuery(route, { page }))
  const remote = useRemoteList<Product>("products", { favorites: 1, page, perPage: 8 })
  return <>
    <Title>Sản phẩm yêu thích</Title>
    {remote.items.length > 0 ? <div className="product-grid account-favorites-grid">{remote.items.map(product => <ProductCard key={product.id} product={product} liked={api.favorites(db).includes(product.id)} add={() => sync(() => api.addToCart(product.id))} favorite={() => sync(() => api.favorite(product.id))} />)}</div> : !remote.loading && !remote.error && <Empty title="Chưa có sản phẩm yêu thích" body="Nhấn biểu tượng trái tim trên sản phẩm để lưu vào danh sách của bạn." action={<NavigationButton to={"/products"}>Khám phá sản phẩm</NavigationButton>} />}
    <RemotePager pagination={remote.pagination} onPage={setPage} loading={remote.loading} error={remote.error} onRetry={remote.retry} />
  </>
}
function Account({ orderId, route }: { orderId?: string; route: string }) {
  const { db, user, sync, act, setAuth, busy } = useShop()
  const params = new URLSearchParams(route.split("?")[1])
  const requestedTab = params.get("tab")
  const tab = route.split("?")[0] === "/favorites"
    ? "favorites"
    : requestedTab === "profile" || requestedTab === "security" || requestedTab === "favorites"
      ? requestedTab
      : "orders"
  const setTab = (next: string) => go(next === "orders" ? "/account" : `/account?tab=${next}`)
  const [name, setName] = useState(user?.name ?? "")
  const [phone, setPhone] = useState(user?.phone ?? "")
  const [address, setAddress] = useState(user?.address ?? "")
  const status = params.get("status") ?? "all"
  const page = Number(params.get("page") ?? 1)
  const setStatus = (status: string) => go(withQuery(route, { status: status === "all" ? null : status, page: null }))
  const setPage = (page: number) => go(withQuery(route, { page }))
  const remote = useRemoteList<Order>(
    "orders",
    { page, status: status === "all" ? "" : status },
    Boolean(user) && tab === "orders" && !orderId,
  )
  const detail = useRemoteItem<Order>("orders", user ? orderId : undefined)
  if (!user)
    return (
      <main className="container page">
        <Empty
          title="Góc riêng của bạn tại TechZone"
          body="Đăng nhập để quản lý tài khoản và theo dõi đơn hàng."
          action={
            <Button onClick={() => setAuth(true)}>Đăng nhập / Đăng ký</Button>
          }
        />
      </main>
    )
  const orders = orderId ? (detail.item ? [detail.item] : []) : remote.items
  return (
    <main className="container page">
      <Breadcrumb name="Tài khoản của tôi" />
      <Title sub="Quản lý thông tin và hành trình mua sắm của bạn.">
        Xin chào, {user.name.split(" ").slice(-2).join(" ")}.
      </Title>
      <div className="account-layout">
        <aside className="surface account-nav">
          <div className="account-avatar">
            <UserAvatar user={user} />
          </div>
          <strong>{user.name}</strong>
          <span className="muted">{user.email}</span>
          <Badge
            label={
              user.role === "ADMIN" ? "Quản trị viên" : "Thành viên TechZone"
            }
            variant="brand"
          />
          <Button
            variant="subtle"
            aria-pressed={tab === "orders"}
            className={tab === "orders" ? "selected" : ""}
            onClick={() => setTab("orders")}
            iconStart={<Package size={18} />}
          >
            Đơn hàng của tôi
          </Button>
          <Button
            variant="subtle"
            aria-pressed={tab === "profile"}
            className={tab === "profile" ? "selected" : ""}
            onClick={() => setTab("profile")}
            iconStart={<User size={18} />}
          >
            Thông tin cá nhân
          </Button>
          <Button
            variant="subtle"
            aria-pressed={tab === "security"}
            className={tab === "security" ? "selected" : ""}
            onClick={() => setTab("security")}
            iconStart={<Lock size={18} />}
          >
            Bảo mật tài khoản
          </Button>
          <Button
            variant="subtle"
            iconStart={<Heart size={18} />}
            aria-pressed={tab === "favorites"}
            className={tab === "favorites" ? "selected" : ""}
            onClick={() => setTab("favorites")}
          >
            Sản phẩm yêu thích
          </Button>
          {user.role === "ADMIN" && (
            <NavigationButton variant="subtle" to={"/admin"}>
              Trang quản trị <ArrowRight size={16} />
            </NavigationButton>
          )}
          <Button
            variant="subtle"
            iconStart={<LogOut size={18} />}
            onClick={() =>
              sync(async () => {
                await api.logout()
                go("/")
              })
            }
          >
            Đăng xuất
          </Button>
        </aside>
        <section className="account-content">
          {tab === "orders" ? (
            <>
              <Title
                action={
                  <SelectField
                    value={status}
                    onChange={setStatus}
                    options={[
                      { value: "all", label: "Tất cả trạng thái" },
                      ...Object.entries(orderLabels).map(([value, label]) => ({
                        value,
                        label,
                      })),
                    ]}
                  />
                }
              >
                Đơn hàng của tôi
              </Title>
              {orderId && detail.error && <p role="alert">{detail.error}</p>}
              {orders.length ? (
                <div className="form-stack">
                  {orders.map((o) => (
                    <OrderCard key={o.id} order={o} />
                  ))}
                </div>
              ) : !(orderId ? !detail.item || detail.error : remote.loading || remote.error) ? (
                <Empty
                  title="Chưa có đơn hàng phù hợp"
                  body="Những sản phẩm công nghệ tuyệt vời đang chờ bạn."
                  action={
                    <NavigationButton to={"/products"}>
                      Khám phá sản phẩm
                    </NavigationButton>
                  }
                />
              ) : (orderId ? !detail.item && !detail.error : remote.loading) ? <p role="status">Đang tải đơn hàng…</p> : null}
              {!orderId && (
                <RemotePager
                  pagination={remote.pagination}
                  onPage={setPage}
                  loading={remote.loading}
                  error={remote.error}
                  onRetry={remote.retry}
                />
              )}
            </>
          ) : tab === "favorites" ? <AccountFavorites route={route} /> : tab === "security" ? (
            <div className="profile-layout">
              <PasswordForm />
            </div>
          ) : (
            <div className="profile-layout">
            <AvatarForm />
            <Form validationAction={"profile"}
              className="surface form-stack profile-details"
              onSubmit={(e) => {
                e.preventDefault()
                void act(
                  () => api.profile({ name, phone, address }),
                  "Đã cập nhật thông tin cá nhân.",
                )
              }}
            >
              <div><h2 className="text-heading">Thông tin cá nhân</h2><p className="muted">Cập nhật thông tin liên hệ và địa chỉ nhận hàng.</p></div>
              <div className="profile-fields">
              <InputField name="name"
                label="Họ và tên"
                required
                value={name}
                onChange={setName}
              />
              <InputField name="email"
                label="Email"
                value={user.email}
                disabled
                description="Email đăng nhập không thể thay đổi tại đây."
              />
              <InputField name="phone"
                label="Số điện thoại"
                type="tel"
                value={phone}
                onChange={setPhone}
              />
              <TextareaField name="address"
                label="Địa chỉ mặc định"
                value={address}
                onChange={setAddress}
              />
              </div>
              <div className="form-actions"><Button type="submit" disabled={busy}>
                Lưu thay đổi
              </Button></div>
            </Form>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
export default function StorePages({ route }: { route: string }) {
  const { user } = useShop()
  const path = route.split("?")[0]
  if (path === "/products") return <Catalog key={path} route={route} />
  if (path.startsWith("/product/"))
    return <ProductDetail key={path} id={path.slice(9)} />
  if (path === "/cart") return <Cart />
  if (path === "/checkout")
    return <Checkout key={user?.id ?? "guest"} route={route} />
  return <Account key={user?.id ?? "guest"} route={route} orderId={path.startsWith("/order/") ? path.slice(7) : undefined} />
}
