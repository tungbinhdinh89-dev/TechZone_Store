import { Form } from "./shared/components/FormFields"
import { useEffect, useRef, useState, lazy, Suspense } from "react"
import { ThemeProvider, Button, IconButton } from "@figma/astraui"
import { PreferencesProvider, usePreferences } from "./shared/state/preferences"
import { InputField } from "./shared/components/FormFields"
import {
  Search,
  User,
  ShoppingCart,
  Phone,
  MapPin,
  ChevronDown,
  ChevronLeft,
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
  Globe,
  Sun,
  Moon,
} from "lucide-react"
import ShopProvider from "./shared/state/ShopProvider"
import UserAvatar from "./shared/components/UserAvatar"
import { useShop } from "./shared/state/shop-context"
import { api } from "./shared/api/service"
import { money } from "./shared/types/store"
import { go, NavLink, NavigationButton, Title, ProductCard, categoryIcons } from "./shared/components/ui"
import { currentRoute } from "./shared/utils/routing"
import SeoMetadata from "./shared/components/SeoMetadata"
import PageSpinner from "./shared/components/PageSpinner"
const StorePages = lazy(() => import("./storefront/StorePages"))
const ContentPages = lazy(() => import("./storefront/ContentPages"))
const Admin = lazy(() => import("./admin/AdminApp"))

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
  const { lang, toggleLang, theme, toggleTheme, t } = usePreferences()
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
            <ShieldCheck size={13} /> {t("top.tagline")}
          </span>
          <div className="top-links">
            <NavLink to="/about">
              <MapPin size={12} /> {t("top.stores")}
            </NavLink>
            <NavLink to="/account">
              <Package size={12} /> {t("top.trackOrder")}
            </NavLink>
            <span>
              <Phone size={12} /> {t("top.hotline")}{" "}
              <strong>{setting("setting-phone", t("common.notUpdated"))}</strong>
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
            aria-label={t("nav.searchLabel")}
            value={query}
            onChange={setQuery}
            placeholder={t("nav.searchPlaceholder")}
            prefix={<Search size={18} />}
          />
          <Button type="submit" aria-label={t("common.search")}>
            <Search size={19} />
          </Button>
        </Form>
        <div className="header-actions">
          <div className="pref-controls">
            <button
              type="button"
              className="pref-btn"
              onClick={toggleLang}
              aria-label={t("pref.switchLang")}
              title={t("pref.switchLang")}
            >
              <Globe size={15} />
              <span>{lang.toUpperCase()}</span>
            </button>
            <button
              type="button"
              className="pref-btn pref-btn-icon"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? t("pref.switchThemeLight") : t("pref.switchThemeDark")}
              title={theme === "dark" ? t("pref.switchThemeLight") : t("pref.switchThemeDark")}
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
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
                <div className="header-user-profile">
                  <strong>{user.name}</strong>
                  <small>{user.role === "ADMIN" ? t("admin.roleLabel") : "Thành viên TechZone"}</small>
                </div>
                <NavLink to="/account?tab=profile"><User size={16} /> {t("nav.myAccount")}</NavLink>
                <NavLink to="/account"><Package size={16} /> {t("nav.myOrders")}</NavLink>
                <NavLink to="/account?tab=favorites"><Heart size={16} /> {t("nav.favorites")}</NavLink>
                {user.role === "ADMIN" && <NavLink to="/admin"><Settings size={16} /> {t("nav.adminPortal")}</NavLink>}
                <button type="button" className="header-user-logout" onClick={() => sync(async () => { await api.logout(); go("/") })}><LogOut size={16} /> {t("nav.logout")}</button>
              </nav>
            </details>
          ) : (
            <div className="header-auth-links">
              <button type="button" onClick={() => { setRegister(false); setAuthError(""); setAuth(true) }}>{t("nav.login")}</button>
              <button type="button" onClick={() => { setRegister(true); setAuthError(""); setAuth(true) }}>{t("nav.register")}</button>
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
            <span>{t("nav.cart")}</span>
          </NavigationButton>
          <IconButton
            className="mobile-menu"
            variant="subtle"
            icon={<Menu />}
            aria-label={mobile ? t("nav.closeMenu") : t("nav.openMenu")}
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
              {t("nav.categories")}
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
              ["/", t("nav.home")],
              ["/products", t("nav.products")],
              ["/services", t("nav.services")],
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
              <Zap size={15} fill="currentColor" /> {t("nav.promotions")}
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
                {t("nav.support")} <ChevronDown size={14} />
              </summary>
              <div className="nav-support-dropdown">
                <NavLink to="/pricing">{t("nav.pricing")}</NavLink>
                <NavLink to="/news">{t("nav.news")}</NavLink>
                <NavLink to="/faq">{t("nav.faq")}</NavLink>
                <NavLink to="/about">{t("nav.about")}</NavLink>
                <NavLink to="/contact">{t("nav.contact")}</NavLink>
              </div>
            </details>
            <NavLink to="/account" className="mobile-account-link"><User size={18} /> {t("nav.myAccount")}</NavLink>
          </nav>
          <NavLink to="/contact" className="nav-sale">
            <Headphones size={15} /> {t("nav.consult")}
          </NavLink>
        </div>
      </div>
      {user?.role === "ADMIN" && (
        <div className="admin-access">
          <span>{t("nav.adminBanner")}</span>
          <NavLink to="/admin">
            <Settings size={14} /> {t("nav.openAdmin")} <ArrowRight size={14} />
          </NavLink>
          <Button
            variant="subtle"
            size="small"
            onClick={() => sync(() => api.logout())}
          >
            <LogOut size={14} /> {t("nav.logout")}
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
  const { t } = usePreferences()
  return (
    <div className={`benefits ${compact ? "benefits-footer" : ""}`}>
      {[
        {
          icon: ShieldCheck,
          title: t("home.benefit1Title"),
          sub: t("home.benefit1Sub"),
        },
        {
          icon: Truck,
          title: t("home.benefit2Title"),
          sub: t("home.benefit2SubPrefix") + money(useShop().db.shipping.freeFrom),
        },
        {
          icon: Settings,
          title: t("home.benefit3Title"),
          sub: t("home.benefit3Sub"),
        },
        {
          icon: Headphones,
          title: t("home.benefit4Title"),
          sub: t("home.benefit4Sub"),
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
  const { t } = usePreferences()
  const categories = db.categories
  const liked = api.favorites(db)
  const [tab, setTab] = useState("all")
  const [slide, setSlide] = useState(0)
  const [paused, setPaused] = useState(false)
  const [parallax, setParallax] = useState({ x: 0, y: 0 })
  const presentation = db.presentation ?? {}
  const heroBasePrice = Number(
    db.content.settings.find((entry) => entry.id === "hero-price")?.body ?? 0,
  )
  const spotlightProducts = db.products
    .filter((p) => p.status === "active" && p.image && (p.oldPrice > p.price || p.featured))
    .slice(0, 2)
  const heroSlides = [
    {
      id: "cms-hero",
      theme: "hero-slide-0",
      eyebrow: presentation["hero-eyebrow"] || "PC GAMING THẾ HỆ MỚI",
      title: presentation["hero-title"] || "Banner đang cập nhật",
      description: presentation["hero-description"] || "",
      priceLabel: "Chỉ từ",
      price: heroBasePrice,
      oldPrice: 0,
      ctaUrl: presentation["hero-cta-url"] || "/products",
      ctaLabel: presentation["hero-cta-label"] || "Khám phá ngay",
      image: presentation["hero-image"] || "",
      imageAlt: presentation["hero-title"] || "Banner cửa hàng",
      guarantee: "Bảo hành 36 tháng",
    },
    ...spotlightProducts.map((item, idx) => ({
      id: `product-${item.id}`,
      theme: idx === 0 ? "hero-slide-1" : "hero-slide-2",
      eyebrow: item.oldPrice > item.price
        ? `ƯU ĐÃI GIẢM ${Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100)}%`
        : `SẢN PHẨM NỔI BẬT · ${item.brand.toUpperCase()}`,
      title: item.name,
      description: item.specs.slice(0, 3).join(" · ") || (item.description ?? "").slice(0, 120),
      priceLabel: "Giá ưu đãi",
      price: item.price,
      oldPrice: item.oldPrice > item.price ? item.oldPrice : 0,
      ctaUrl: `/products/${item.id}`,
      ctaLabel: "Xem chi tiết",
      image: item.image,
      imageAlt: item.name,
      guarantee: "Chính hãng 100%",
    })),
  ]
  const activeSlide = heroSlides[slide % heroSlides.length] ?? heroSlides[0]
  useEffect(() => {
    if (paused || heroSlides.length <= 1) return
    const timer = setInterval(() => {
      setSlide((prev) => (prev + 1) % heroSlides.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [paused, heroSlides.length])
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
        <div
          className={`hero-banner ${activeSlide.theme} ${activeSlide.image ? "" : "hero-banner-no-image"}`}
          role="region"
          aria-roledescription="carousel"
          aria-label="Banner khuyến mãi và sản phẩm nổi bật"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => { setPaused(false); setParallax({ x: 0, y: 0 }) }}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14
            const y = ((e.clientY - rect.top) / rect.height - 0.5) * 10
            setParallax({ x, y })
          }}
        >
          <div className="hero-grid" />
          <div className="hero-copy hero-slide-anim" key={activeSlide.id}>
            <span className="hero-eyebrow">
              <span />{" "}
              {activeSlide.eyebrow}
            </span>
            <h1 className="hero-title">
              {activeSlide.title}
            </h1>
            {activeSlide.description && <p>{activeSlide.description}</p>}
            <div className="hero-price">
              {activeSlide.priceLabel}{" "}
              <strong>{money(activeSlide.price)}</strong>
              {activeSlide.oldPrice > 0 && (
                <del className="hero-old-price">{money(activeSlide.oldPrice)}</del>
              )}
            </div>
            {activeSlide.ctaUrl && activeSlide.ctaLabel && (
              <NavigationButton
                to={activeSlide.ctaUrl}
                iconEnd={<ArrowRight size={16} />}
              >
                {activeSlide.ctaLabel}
              </NavigationButton>
            )}
            <div className="hero-logos">
              <span>
                intel<span className="logo-reg">®</span>
              </span>
              <span className="nvidia-logo">
                NVIDIA<span>GEFORCE RTX</span>
              </span>
              <span className="hero-guarantee">
                <ShieldCheck size={16} /> {activeSlide.guarantee}
              </span>
            </div>
          </div>
          {activeSlide.image && (
            <img
              key={`${activeSlide.id}-img`}
              className="hero-pc hero-slide-anim"
              src={activeSlide.image}
              alt={activeSlide.imageAlt}
              style={{ transform: `translate3d(${parallax.x.toFixed(1)}px, ${parallax.y.toFixed(1)}px, 0)` }}
            />
          )}
          <div
            className="hero-orbit"
            style={{ transform: `translate3d(${(-parallax.x * 0.6).toFixed(1)}px, ${(-parallax.y * 0.6).toFixed(1)}px, 0)` }}
          />
          {heroSlides.length > 1 && (
            <>
              <button
                type="button"
                className="hero-arrow hero-arrow-prev"
                aria-label="Slide trước"
                onClick={() => setSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="hero-arrow hero-arrow-next"
                aria-label="Slide tiếp theo"
                onClick={() => setSlide((prev) => (prev + 1) % heroSlides.length)}
              >
                <ChevronRight size={18} />
              </button>
              <div className="hero-pagination" aria-label="Chọn slide banner">
                {heroSlides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    className={idx === slide % heroSlides.length ? "selected" : ""}
                    aria-label={`Slide ${idx + 1}: ${s.title}`}
                    aria-current={idx === slide % heroSlides.length ? "true" : undefined}
                    onClick={() => setSlide(idx)}
                  />
                ))}
              </div>
            </>
          )}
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
        <Title level={2} sub={t("home.categoriesSub")}>{t("home.categoriesTitle")}</Title>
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
              {t("home.dealsTitle")}
            </h2>
            <span className="deal-label">{t("home.dealsLabel")}</span>
          </div>
          <div className="deal-clock">
            <span>{t("home.dealsEndsIn")}</span>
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
              {t("common.viewAll")} <ArrowRight size={15} />
            </NavLink>
          </div>
        </div>
        <div className="deal-tabs">
          {[
            ["all", t("common.all")],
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
          <ShieldCheck size={14} /> {t("home.dealsNote")}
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
          sub={t("home.featuredSub")}
          action={
            <NavLink to="/products">
              {t("home.featuredAction")} <ArrowRight size={15} />
            </NavLink>
          }
        >
          {t("home.featuredTitle")}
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
        <span>{t("home.brandsEyebrow")}</span>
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
          sub={t("home.newsSub")}
          action={
            <NavLink to="/news">
              {t("home.newsAction")} <ArrowRight size={15} />
            </NavLink>
          }
        >
          {t("home.newsTitle")}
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
  const { t } = usePreferences()
  const brand=db.presentation?.['brand-name'] || 'TechZone'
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
              {t("footer.newsletterTitle")}
            </h2>
            <p>
              {t("footer.newsletterSub")}
            </p>
          </div>
          <Form validationAction={"newsletter"}
            onSubmit={(e) => {
              e.preventDefault()
              void act(async () => {
                await api.newsletter(email)
                setEmail("")
              }, t("footer.subscribeSuccess"))
            }}
          >
            <InputField name="email"
              aria-label="Email nhận tin"
              type="email"
              required
              placeholder={t("footer.emailPlaceholder")}
              value={email}
              onChange={setEmail}
            />
            <Button type="submit" iconEnd={<ArrowRight size={16} />}>
              {t("footer.subscribe")}
            </Button>
          </Form>
        </div>
      </div>
      <div className="container footer-content">
        <div className="footer-brand">
          <Brand />
          <p>
            {db.presentation?.['home-intro'] || t("common.notUpdated")}
          </p>
          <div className="footer-hotline">
            <Headphones size={24} />
            <div>
              <span>{t("footer.freeConsult")}</span>
              <strong>{settings("setting-phone", t("common.notUpdated"))}</strong>
            </div>
          </div>
          <p>{settings("setting-hours", t("common.notUpdated"))}</p>
        </div>
        <div>
          <strong>{t("footer.aboutHeading")} {brand}</strong>
          <NavLink to="/about">{t("footer.aboutLink")} {brand}</NavLink>
          <NavLink to="/news">{t("nav.news")}</NavLink>
          <NavLink to="/services">{t("footer.ourServices")}</NavLink>
          <NavLink to="/contact">{t("footer.contactFeedback")}</NavLink>
        </div>
        <div>
          <strong>{t("footer.supportHeading")}</strong>
          <NavLink to="/faq">{t("nav.faq")}</NavLink>
          <NavLink to="/policies">{t("footer.warrantyPolicy")}</NavLink>
          <NavLink to="/policies">{t("footer.shippingReturn")}</NavLink>
          <NavLink to="/pricing">{t("nav.pricing")}</NavLink>
        </div>
        <div>
          <strong>{t("footer.connectHeading")} {brand}</strong>
          <p>
            <MapPin size={15} />{" "}
            {db.presentation?.['setting-address'] || t("common.notUpdated")}
          </p>
          <p>
            <Mail size={15} /> {settings("setting-email", t("common.notUpdated"))}
          </p>
          <div className="footer-secure">
            <ShieldCheck size={19} /> {t("footer.trustBadge")}
          </div>
          <NavLink to="/account">
            <User size={15} /> {t("footer.accountOrders")}
          </NavLink>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {brand}. Copyright by Nguyễn Thanh Tùng.</span>
        <span>{t("footer.storeSubtitle")}</span>
        <NavLink to="/policies">{t("footer.termsPrivacy")}</NavLink>
      </div>
    </footer>
  )
}
function Shell() {
  const route = useRoute()
  return <><SeoMetadata route={route} /><ShellContent route={route} /></>
}
function ShellContent({route}:{route:string}) {
  const { setAuth, setRegister, setAuthError } = useShop()
  const { t } = usePreferences()
  const [routeLoading, setRouteLoading] = useState(false)
  const prevRouteRef = useRef(route)
  useEffect(() => {
    if (prevRouteRef.current === route) return
    prevRouteRef.current = route
    setRouteLoading(true)
    const timer = window.setTimeout(() => setRouteLoading(false), 260)
    return () => window.clearTimeout(timer)
  }, [route])
  if (route.startsWith("/admin"))
    return (
      <>
        {routeLoading && <PageSpinner overlay label={t("common.loading")} />}
        <Suspense
          fallback={
            <PageSpinner fullscreen label="Đang tải trang quản trị..." />
          }
        >
          <Admin route={route} />
        </Suspense>
      </>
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
      {routeLoading && <PageSpinner overlay label={t("common.loading")} />}
      <Header route={route} />
      <Suspense
        fallback={
          <PageSpinner label={t("common.loading")} />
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
      <PreferencesProvider>
        <ShopProvider>
          <Shell />
        </ShopProvider>
      </PreferencesProvider>
    </ThemeProvider>
  )
}
