import { Form } from "./fields"
import { useEffect, useRef, useState, lazy, Suspense } from "react"
import { ThemeProvider, Button, IconButton, useTheme } from "@figma/astraui"
import { InputField } from "./fields"
import {
  Search,
  User,
  ShoppingCart,
  Phone,
  MapPin,
  ChevronDown,
  ChevronRight,
  Menu,
  Zap,
  ShieldCheck,
  Truck,
  Headphones,
  ArrowRight,
  ArrowUpRight,
  Heart,
  Package,
  Mail,
  Cpu,
  Monitor,
  Settings,
  LogOut,
} from "lucide-react"
import ShopProvider from "./context"
import UserAvatar from "./UserAvatar"
import { useShop } from "./shop-context"
import { api } from "./service"
import { money } from "./data"
import { go, NavLink, NavigationButton, Title, ProductCard, categoryIcons } from "./ui"
import { currentRoute } from "./routing"
import SeoMetadata from "./SeoMetadata"
const StorePages = lazy(() => import("./StorePages"))
const ContentPages = lazy(() => import("./ContentPages"))
const Admin = lazy(() => import("./Admin"))

function useRoute() {
  const [route, setRoute] = useState(currentRoute)
  useEffect(() => {
    const change = () => setRoute(currentRoute())
    window.addEventListener("hashchange", change)
    window.addEventListener("popstate", change)
    return () => { window.removeEventListener("hashchange", change); window.removeEventListener("popstate", change) }
  }, [])
  return route
}
function Brand({ light = false }: { light?: boolean }) {
  const p=useShop().db.presentation ?? {}
  const name = p['brand-name'] || 'TechZone'
  return (
    <NavigationButton
      variant="subtle"
      className={`brand ${light ? "brand-light" : ""}`}
      to={"/"}
      aria-label={`${name} - Trang chủ`}
    >
      {p['brand-logo'] ? (
        <img className="cms-brand-logo" src={p['brand-logo']} alt="" />
      ) : (
        <span className="brand-mark" aria-hidden="true">
          <Zap size={18} fill="currentColor" />
        </span>
      )}
      <span>
        {name}
        <span className="brand-period">.</span>
      </span>
    </NavigationButton>
  )
}
function Header({ route }: { route: string }) {
  const { db, user, sync, setAuth, setRegister, setAuthError } = useShop()
  const [query, setQuery] = useState("")
  const [mobile, setMobile] = useState(false)
  const [categoryMenu, setCategoryMenu] = useState(false)
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!mobile && !categoryMenu) return
    const close = () => { setMobile(false); setCategoryMenu(false) }
    const outside = (event: PointerEvent) => { if (!header.current?.contains(event.target as Node)) close() }
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") close() }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("keydown", escape)
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape) }
  }, [mobile, categoryMenu])
  useEffect(() => {
    setMobile(false)
    setCategoryMenu(false)
  }, [route])
  const count = api.cart(db).reduce((n, i) => n + i.quantity, 0)
  const setting = (id: string, fallback: string) =>
    db.presentation?.[id] || fallback
  return (
    <header className="site-header" ref={header}>
      <div className="top-strip">
        <div className="container top-strip-inner">
          <span className="flex items-center gap-md">
            <ShieldCheck size={13} /> Linh kiện máy tính chính hãng · Bảo hành theo hãng
          </span>
          <div className="top-links">
            <NavLink to="/about">
              <MapPin size={12} /> Hệ thống cửa hàng
            </NavLink>
            <NavLink to="/account">
              <Package size={12} /> Tra cứu đơn hàng
            </NavLink>
            <span>
              <Phone size={12} /> Hotline:{" "}
              <strong>{setting("setting-phone", "Chưa cập nhật")}</strong>
            </span>
          </div>
        </div>
      </div>
      <div className="container header-main">
        <Brand />
        <Form validationAction={""}
          className="header-search"
          onSubmit={(e) => {
            e.preventDefault()
            go(`/products?q=${encodeURIComponent(query)}`)
          }}
        >
          <InputField name="q" maxLength={100}
            aria-label="Tìm kiếm sản phẩm"
            value={query}
            onChange={setQuery}
            placeholder="Tìm tên sản phẩm, mã linh kiện..."
            prefix={<Search size={18} />}
          />
          <Button type="submit" aria-label="Tìm kiếm">
            <Search size={19} />
          </Button>
        </Form>
        <div className="header-actions">
          {user ? (
            <details className="header-user-menu" key={route}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) event.currentTarget.open = false
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.currentTarget.open = false
                  event.currentTarget.querySelector("summary")?.focus()
                }
              }}>
              <summary aria-label="Menu tài khoản">
                <UserAvatar user={user} />
                <span>{user.name.split(" ").slice(-2).join(" ")}</span>
                <ChevronDown size={14} />
              </summary>
              <nav className="header-user-dropdown" aria-label="Tài khoản của bạn">
                <NavLink to="/account"><Package size={17} /> Đơn hàng của tôi</NavLink>
                <NavLink to="/account?tab=profile"><User size={17} /> Thông tin cá nhân</NavLink>
                <NavLink to="/account?tab=favorites"><Heart size={17} /> Sản phẩm yêu thích</NavLink>
                {user.role === "ADMIN" && <NavLink to="/admin"><Settings size={17} /> Trang quản trị</NavLink>}
                <button type="button" onClick={() => sync(async () => { await api.logout(); go("/") })}><LogOut size={17} /> Đăng xuất</button>
              </nav>
            </details>
          ) : (
            <div className="header-auth-links">
              <button type="button" onClick={() => { setRegister(false); setAuthError(""); setAuth(true) }}>Đăng nhập</button>
              <button type="button" onClick={() => { setRegister(true); setAuthError(""); setAuth(true) }}>Đăng ký</button>
            </div>
          )}
          <span className="header-divider" />
          <NavigationButton
            variant="subtle"
            className="header-cart"
            to={"/cart"}
          >
            <span className="cart-symbol">
              <ShoppingCart size={26} strokeWidth={1.5} />
              <span className="cart-count">{count}</span>
            </span>
            <span>Giỏ hàng</span>
          </NavigationButton>
          <IconButton
            className="mobile-menu"
            variant="subtle"
            icon={<Menu />}
            aria-label={mobile ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobile}
            aria-controls="store-navigation"
            onClick={() => { setMobile(!mobile); setCategoryMenu(false) }}
          />
        </div>
      </div>
      <div className="nav-border">
        <div className="container main-nav">
          <div className="category-nav-wrap">
            <Button
              className="category-nav"
              iconStart={<Menu size={19} />}
              iconEnd={<ChevronDown size={15} />}
              aria-expanded={categoryMenu}
              aria-controls="store-categories"
              onClick={() => { setCategoryMenu(!categoryMenu); setMobile(false) }}
            >
              Danh mục sản phẩm
            </Button>
            {categoryMenu && (
              <div className="category-dropdown" id="store-categories">
                <CategoryList />
              </div>
            )}
          </div>
          <nav
            id="store-navigation"
            className={`nav-links ${mobile ? "is-open" : ""}`}
            aria-label="Điều hướng chính"
          >
            {[
              ["/", "Trang chủ"],
              ["/products", "Sản phẩm"],
              ["/services", "Dịch vụ"],
            ].map(([path, name]) => (
              <NavLink
                key={path}
                to={path}
                className={route.split("?")[0] === path ? "active" : ""}
              >
                {name}
              </NavLink>
            ))}
            <NavLink
              to="/products?sale=1"
              className={route === "/products?sale=1" ? "active nav-promo-link" : "nav-promo-link"}
            >
              <Zap size={15} fill="currentColor" /> Khuyến mãi
            </NavLink>
            <details
              className="nav-support-menu"
              key={`support-${route}`}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  event.currentTarget.open = false
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.currentTarget.open = false
                  event.currentTarget.querySelector("summary")?.focus()
                }
              }}
            >
              <summary className={["/pricing", "/news", "/about", "/contact", "/faq", "/policies"].includes(route.split("?")[0]) ? "active" : ""}>
                Hỗ trợ <ChevronDown size={14} />
              </summary>
              <div className="nav-support-dropdown">
                <NavLink to="/pricing">Bảng giá dịch vụ</NavLink>
                <NavLink to="/news">Tin công nghệ</NavLink>
                <NavLink to="/faq">Câu hỏi thường gặp</NavLink>
                <NavLink to="/about">Giới thiệu TechZone</NavLink>
                <NavLink to="/contact">Liên hệ & đặt lịch</NavLink>
              </div>
            </details>
            <NavLink to="/account" className="mobile-account-link"><User size={18} /> Tài khoản của tôi</NavLink>
          </nav>
          <NavLink to="/contact" className="nav-sale">
            <Headphones size={15} /> Tư vấn cấu hình
          </NavLink>
        </div>
      </div>
      {user?.role === "ADMIN" && (
        <div className="admin-access">
          <span>Bạn đang đăng nhập với quyền quản trị viên</span>
          <NavLink to="/admin">
            <Settings size={14} /> Mở trang quản trị <ArrowRight size={14} />
          </NavLink>
          <Button
            variant="subtle"
            size="small"
            onClick={() => sync(() => api.logout())}
          >
            <LogOut size={14} /> Đăng xuất
          </Button>
        </div>
      )}
    </header>
  )
}
function CategoryList() {
  const categories = useShop().db.categories
  return (
    <div className="category-list">
      {categories.map((category) => {
        const Icon =
          categoryIcons[(category.id as keyof typeof categoryIcons)] ?? Cpu
        return (
          <NavigationButton
            key={category.id}
            variant="subtle"
            to={`/products?category=${category.id}`}
            iconStart={<Icon size={18} strokeWidth={1.5} />}
            iconEnd={<ChevronRight size={13} />}
          >
            {category.name}
          </NavigationButton>
        )
      })}
    </div>
  )
}
function Benefits({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`benefits ${compact ? "benefits-footer" : ""}`}>
      {[
        {
          icon: ShieldCheck,
          title: "100% chính hãng",
          sub: "Đầy đủ tem, hóa đơn và nguồn gốc rõ ràng",
        },
        {
          icon: Truck,
          title: "Giao hàng toàn quốc",
          sub: "Miễn phí cho đơn từ " + money(useShop().db.shipping.freeFrom),
        },
        {
          icon: Settings,
          title: "Bảo hành theo hãng",
          sub: "Tiếp nhận và hỗ trợ xử lý tại cửa hàng",
        },
        {
          icon: Headphones,
          title: "Tư vấn kỹ thuật",
          sub: "Hỗ trợ chọn linh kiện theo ngân sách",
        },
      ].map(({ icon: Icon, title, sub }) => (
        <div className="benefit" key={title}>
          <span className="benefit-icon">
            <Icon size={25} strokeWidth={1.5} />
          </span>
          <div>
            <strong>{title}</strong>
            <p>{sub}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
function Home() {
  const { db, act, sync } = useShop()
  const categories = db.categories
  const liked = api.favorites(db)
  const [tab, setTab] = useState("all")
  const presentation=db.presentation ?? {}
  const [seconds, setSeconds] = useState(
    () =>
      Math.max(
        0,
        Math.floor(
          (Date.parse(
            db.content.settings.find((entry) => entry.id === "sale-ends-at")
              ?.body ?? "",
          ) -
            Date.now()) /
            1000,
        ),
      ) || 0,
  )
  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer)
  }, [])
  const promotions = ['gpu','monitor'].filter(kind => {
    const prefix = `promo-${kind}-`
    return presentation[prefix+'enabled'] === '1' && Boolean(presentation[prefix+'title'] || presentation[prefix+'description'] || presentation[prefix+'image'] || (presentation[prefix+'cta-label'] && presentation[prefix+'cta-url']))
  })
  const products = db.products
    .filter(
      (p) =>
        p.status === "active" &&
        p.featured &&
        (tab === "all" || p.category === tab),
    )
    .slice(0, 5)
  return (
    <main className="container home">
      <section className={`hero-layout ${promotions.length ? '' : 'hero-layout-no-promos'}`} aria-label="Ưu đãi nổi bật">
        <aside className="hero-categories">
          <CategoryList />
        </aside>
        <div className={`hero-banner ${presentation['hero-image'] ? '' : 'hero-banner-no-image'}`}>
          <div className="hero-grid" />
          <div className="hero-copy">
            <span className="hero-eyebrow">
              <span />{" "}
              {presentation['hero-eyebrow']}
            </span>
            <h1 className="hero-title">
              {presentation['hero-title'] || 'Banner đang cập nhật'}
            </h1>
            <p>
              {presentation['hero-description']}
            </p>
            <div className="hero-price">
              Chỉ từ{" "}
              <strong>
                {money(
                  Number(
                    db.content.settings.find(
                      (entry) => entry.id === "hero-price",
                    )?.body ?? 0,
                  ),
                )}
              </strong>
            </div>
            {presentation['hero-cta-url'] && presentation['hero-cta-label'] && <NavigationButton
              to={presentation['hero-cta-url']}
              iconEnd={<ArrowRight size={16} />}
            >
              {presentation['hero-cta-label']}
            </NavigationButton>}
            <div className="hero-logos">
              <span>
                intel<span className="logo-reg">®</span>
              </span>
              <span className="nvidia-logo">
                NVIDIA<span>GEFORCE RTX</span>
              </span>
              <span className="hero-guarantee">
                <ShieldCheck size={16} /> Bảo hành 36 tháng
              </span>
            </div>
          </div>
          {presentation['hero-image'] && <img
            className="hero-pc"
            src={presentation['hero-image']}
            alt={presentation['hero-title'] || 'Banner cửa hàng'}
          />}
          <div className="hero-orbit" />
        </div>
        {promotions.length > 0 && <div className="hero-promos">
          {promotions.map(kind => {
            const prefix = `promo-${kind}-`, value = (field:string) => presentation[prefix+field] ?? ''
            return <div className={`promo promo-${kind}`} key={kind}>
              <div className="promo-text">
                {value('description') && <span>{value('description')}</span>}
                {value('title') && <h2 className="promo-title">{value('title')}</h2>}
                {value('cta-url') && value('cta-label') && <NavLink to={value('cta-url')}>{value('cta-label')} <ArrowRight size={14} /></NavLink>}
              </div>
              {value('image') && <img src={value('image')} alt={value('image-alt')} />}
            </div>
          })}
        </div>}
      </section>
      <Benefits />
      <section className="category-section">
        <Title level={2} sub="Chọn nhanh nhóm linh kiện phù hợp nhu cầu của bạn">Bạn đang tìm sản phẩm gì?</Title>
        <div className="category-tiles">
          {categories
            .filter((c) => !["psu", "case", "cooling"].includes(c.id))
            .map((category) => {
              const Icon =
                categoryIcons[(category.id as keyof typeof categoryIcons)] ??
                Cpu
              return (
                <NavigationButton
                  variant="subtle"
                  key={category.id}
                  className="category-tile"
                  to={`/products?category=${category.id}`}
                >
                  <span className={`category-tile-icon icon-${category.id}`}>
                    <Icon size={31} strokeWidth={1.3} />
                  </span>
                  <strong>{category.short}</strong>
                  <span>{category.detail}</span>
                </NavigationButton>
              )
            })}
        </div>
      </section>
      <section className="deals-section">
        <div className="deal-heading">
          <div className="deal-title">
            <span className="deal-zap">
              <Zap size={25} fill="currentColor" />
            </span>
            <h2>
              Khuyến mãi nổi bật
            </h2>
            <span className="deal-label">GIÁ ƯU ĐÃI · SỐ LƯỢNG CÓ HẠN</span>
          </div>
          <div className="deal-clock">
            <span>Kết thúc sau</span>
            {[
              Math.floor(seconds / 3600),
              Math.floor(seconds / 60) % 60,
              seconds % 60,
            ].map((value, i) => (
              <span className="clock-part" key={i}>
                {String(value).padStart(2, "0")}
              </span>
            ))}
            <NavLink to="/products?sale=1">
              Xem tất cả <ArrowRight size={15} />
            </NavLink>
          </div>
        </div>
        <div className="deal-tabs">
          {[
            ["all", "Tất cả"],
            ...categories
              .slice(0, 5)
              .map((category) => [category.id, category.short]),
          ].map(([id, label]) => (
            <Button
              key={id}
              variant="subtle"
              className={tab === id ? "selected" : ""}
              onClick={() => setTab(id)}
            >
              {label}
            </Button>
          ))}
        </div>
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              liked={liked.includes(p.id)}
              add={() =>
                void act(
                  () => api.addToCart(p.id),
                  "Đã thêm sản phẩm vào giỏ hàng.",
                )
              }
              favorite={() => sync(() => api.favorite(p.id))}
            />
          ))}
        </div>
        <p className="deals-note">
          <ShieldCheck size={14} /> Giá đã bao gồm VAT · Bảo hành chính hãng ·
          Hỗ trợ trả góp tại cửa hàng
        </p>
      </section>
      {presentation['build-banner-enabled'] === '1' && <section className="build-banner" aria-label="Tư vấn cấu hình">
        <span className="build-icon">
          <Cpu size={40} strokeWidth={1.25} />
        </span>
        <div>
          {presentation['build-banner-eyebrow'] && <span className="eyebrow">{presentation['build-banner-eyebrow']}</span>}
          {presentation['build-banner-title'] && <h2>{presentation['build-banner-title']}</h2>}
          {presentation['build-banner-description'] && <p>{presentation['build-banner-description']}</p>}
        </div>
        {presentation['build-banner-cta-url'] && presentation['build-banner-cta-label'] && <NavigationButton
          to={presentation['build-banner-cta-url']}
          iconEnd={<ArrowUpRight size={16} />}
        >
          {presentation['build-banner-cta-label']}
        </NavigationButton>}
      </section>}
      <section className="featured-section">
        <Title level={2}
          sub="Các mẫu linh kiện được khách hàng chọn mua nhiều"
          action={
            <NavLink to="/products">
              Xem tất cả sản phẩm <ArrowRight size={15} />
            </NavLink>
          }
        >
          Sản phẩm nổi bật
        </Title>
        <div className="product-grid">
          {db.products
            .filter((p) => p.status === "active")
            .slice(5, 10)
            .map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                liked={liked.includes(p.id)}
                add={() =>
                  void act(() => api.addToCart(p.id), "Đã thêm vào giỏ hàng.")
                }
                favorite={() => sync(() => api.favorite(p.id))}
              />
            ))}
        </div>
      </section>
      <section className="brands-section">
        <span>ĐỒNG HÀNH CÙNG CÁC THƯƠNG HIỆU HÀNG ĐẦU</span>
        <div>
          {db.brands.map((brand) => (
            <NavigationButton
              key={brand}
              variant="subtle"
              to={`/products?brand=${
                    brand.toLowerCase() === "msi"
                      ? "MSI"
                      : brand === "intel"
                        ? "Intel"
                        : brand === "CORSAIR"
                          ? "Corsair"
                          : brand === "SAMSUNG"
                            ? "Samsung"
                            : brand
                  }`}
            >
              {brand}
            </NavigationButton>
          ))}
        </div>
      </section>
      <section className="news-section">
        <Title level={2}
          sub="Kinh nghiệm chọn linh kiện và hướng dẫn sử dụng máy tính"
          action={
            <NavLink to="/news">
              Tất cả bài viết <ArrowRight size={15} />
            </NavLink>
          }
        >
          Tin công nghệ
        </Title>
        <div className="news-grid">
          {db.content.articles
            .filter((a) => a.status === "published")
            .slice(0, 3)
            .map((article) => (
              <article className="news-card" key={article.id}>
                <NavigationButton
                  variant="subtle"
                  className="news-image-button"
                  to={`/news/${article.id}`}
                >
                  {article.image && <img src={article.image} alt={article.title} loading="lazy" />}
                </NavigationButton>
                <div className="news-meta">
                  <span>{article.extra}</span>
                  <span>
                    {new Date(article.createdAt).toLocaleDateString("vi-VN")} ·
                    {Math.max(
                      1,
                      Math.ceil(article.body.split(/\s+/).length / 200),
                    )}{" "}
                    phút đọc
                  </span>
                </div>
                <h2><NavigationButton
                  variant="subtle"
                  className="news-title"
                  to={`/news/${article.id}`}
                >
                  {article.title}
                </NavigationButton></h2>
                <NavLink to={`/news/${article.id}`}>
                  Đọc bài viết <ArrowUpRight size={14} />
                </NavLink>
              </article>
            ))}
        </div>
      </section>
    </main>
  )
}
function Footer() {
  const { db, act } = useShop()
  const brand=db.presentation?.['brand-name'] || 'Thương hiệu'
  const [email, setEmail] = useState("")
  const settings = (id: string, fallback: string) =>
    db.presentation?.[id] || fallback
  return (
    <footer>
      <div className="newsletter">
        <div className="container newsletter-inner">
          <span className="newsletter-icon">
            <Mail size={29} strokeWidth={1.5} />
          </span>
          <div>
            <h2>
              Đăng ký nhận tin khuyến mãi
            </h2>
            <p>
              Nhận thông báo khi có sản phẩm mới và chương trình giảm giá từ TechZone.
            </p>
          </div>
          <Form validationAction={"newsletter"}
            onSubmit={(e) => {
              e.preventDefault()
              void act(async () => {
                await api.newsletter(email)
                setEmail("")
              }, "Đăng ký nhận tin thành công!")
            }}
          >
            <InputField name="email"
              aria-label="Email nhận tin"
              type="email"
              required
              placeholder="Nhập địa chỉ email của bạn"
              value={email}
              onChange={setEmail}
            />
            <Button type="submit" iconEnd={<ArrowRight size={16} />}>
              Đăng ký
            </Button>
          </Form>
        </div>
      </div>
      <div className="container footer-content">
        <div className="footer-brand">
          <Brand />
          <p>
            {db.presentation?.['home-intro'] || 'Nội dung giới thiệu đang cập nhật'}
          </p>
          <div className="footer-hotline">
            <Headphones size={24} />
            <div>
              <span>Tư vấn mua hàng miễn phí</span>
              <strong>{settings("setting-phone", "Chưa cập nhật")}</strong>
            </div>
          </div>
          <p>{settings("setting-hours", "Chưa cập nhật")}</p>
        </div>
        <div>
          <strong>Về {brand}</strong>
          <NavLink to="/about">Giới thiệu {brand}</NavLink>
          <NavLink to="/news">Tin công nghệ</NavLink>
          <NavLink to="/services">Dịch vụ của chúng tôi</NavLink>
          <NavLink to="/contact">Liên hệ & góp ý</NavLink>
        </div>
        <div>
          <strong>Hỗ trợ khách hàng</strong>
          <NavLink to="/faq">Câu hỏi thường gặp</NavLink>
          <NavLink to="/policies">Chính sách bảo hành</NavLink>
          <NavLink to="/policies">Giao hàng & đổi trả</NavLink>
          <NavLink to="/pricing">Bảng giá dịch vụ</NavLink>
        </div>
        <div>
          <strong>Kết nối với {brand}</strong>
          <p>
            <MapPin size={15} />{" "}
            {db.presentation?.['setting-address'] ||
              "Địa chỉ đang được cập nhật"}
          </p>
          <p>
            <Mail size={15} /> {settings("setting-email", "Chưa cập nhật")}
          </p>
          <div className="footer-secure">
            <ShieldCheck size={19} /> Linh kiện chính hãng · Bảo hành rõ ràng
          </div>
          <NavLink to="/account">
            <User size={15} /> Tài khoản & đơn hàng
          </NavLink>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {brand}. Copyright by Nguyễn Thanh Tùng.</span>
        <span>Cửa hàng linh kiện & dịch vụ máy tính</span>
        <NavLink to="/policies">Điều khoản & quyền riêng tư</NavLink>
      </div>
    </footer>
  )
}
function Shell() {
  const route = useRoute()
  const { setTheme } = useTheme()
  useEffect(() => {
    setTheme("light")
  }, [setTheme])
  return <><SeoMetadata route={route} /><ShellContent route={route} /></>
}
function ShellContent({route}:{route:string}) {
  const { setAuth, setRegister, setAuthError } = useShop()
  if (route.startsWith("/admin"))
    return (
      <Suspense
        fallback={
          <div className="admin-locked">Đang tải trang quản trị...</div>
        }
      >
        <Admin route={route} />
      </Suspense>
    )
  const path = route.split("?")[0]
  const isStore =
    ["/products", "/cart", "/checkout", "/account", "/favorites"].includes(
      path,
    ) ||
    path.startsWith("/product/") ||
    path.startsWith("/order/")
  return (
    <>
      <Header route={route} />
      <Suspense
        fallback={
          <div className="container page" role="status">
            <div className="empty">Đang tải nội dung...</div>
          </div>
        }
      >
        {path === "/" ? (
          <Home />
        ) : ['/login','/register','/regiester'].includes(path) ? (
          <main className="container page"><section className="surface form-stack auth-entry"><h1 className="text-title">{path === '/login' ? 'Đăng nhập TechZone' : 'Tạo tài khoản TechZone'}</h1><p className="muted">Quản lý thông tin cá nhân, lưu giỏ hàng và theo dõi đơn hàng của bạn.</p><Button onClick={()=>{setRegister(path!=='/login');setAuthError("");setAuth(true)}}>{path === '/login' ? 'Đăng nhập' : 'Đăng ký tài khoản'}</Button><NavLink to="/products">Tiếp tục xem sản phẩm <ArrowRight size={16} /></NavLink></section></main>
        ) : isStore ? (
          <StorePages route={route} />
        ) : (
          <ContentPages route={route} />
        )}
      </Suspense>
      <Footer />
      <NavigationButton
        variant="primary"
        className="help-float"
        aria-label="Liên hệ tư vấn"
        to={"/contact"}
      >
        <Headphones size={22} />
        <span>Tư vấn ngay</span>
      </NavigationButton>
    </>
  )
}
export default function App() {
  return (
    <ThemeProvider>
      <ShopProvider>
        <Shell />
      </ShopProvider>
    </ThemeProvider>
  )
}
