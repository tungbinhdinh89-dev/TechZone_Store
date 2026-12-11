// Adapted from TailAdmin Free src/layout/{AppLayout,AppSidebar,AppHeader,Backdrop}.tsx.
// React Router Outlet/nav replaced with TechZone's clean routes and PHP session.
import { useEffect, useRef, useState, type ReactNode } from "react"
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
  Globe,
  Wrench,
  DollarSign,
  Zap,
  Menu,
  X,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Sun,
  Moon,
  Layers,
  Percent,
  Loader2,
} from "lucide-react"
import { usePreferences, type TranslationKey } from "../../shared/state/preferences"
import { SidebarProvider, useSidebar } from "../ui/tailadmin/upstream/SidebarContext"
import Alert from "../ui/tailadmin/upstream/Alert"
import { PortalContext } from "./portal-context"
import { Button, IconButton } from "../ui/AdminControls"
import { useShop } from "../../shared/state/shop-context"
import { api } from "../../shared/api/service"
import { go, NavLink } from "../../shared/components/ui"
import UserAvatar from "../../shared/components/UserAvatar"

type NavItem = { id: string; label: string; icon: typeof LayoutGrid }
type AccordionGroup = {
  id: string
  labelVi: string
  labelEn: string
  icon: typeof LayoutGrid
  items: NavItem[]
}

export const portalAccordionGroups: AccordionGroup[] = [
  {
    id: "sales",
    labelVi: "Bán hàng",
    labelEn: "Sales",
    icon: ShoppingCart,
    items: [
      { id: "orders", label: "Đơn hàng", icon: ShoppingCart },
      { id: "carts", label: "Giỏ hàng", icon: ShoppingCart },
      { id: "coupons", label: "Mã giảm giá & Chiết khấu", icon: Percent },
    ],
  },
  {
    id: "catalog",
    labelVi: "Danh mục & Sản phẩm",
    labelEn: "Catalog",
    icon: Package,
    items: [
      { id: "products", label: "Sản phẩm", icon: Package },
      { id: "categories", label: "Danh mục", icon: Layers },
    ],
  },
  {
    id: "customers",
    labelVi: "Khách hàng",
    labelEn: "Customers",
    icon: Users,
    items: [
      { id: "users", label: "Thành viên", icon: Users },
      { id: "contacts", label: "Liên hệ", icon: Mail },
    ],
  },
  {
    id: "editorial",
    labelVi: "Nội dung & Tin tức",
    labelEn: "Content",
    icon: FileText,
    items: [
      { id: "articles", label: "Bài viết & SEO", icon: FileText },
      { id: "comments", label: "Bình luận", icon: MessageCircle },
      { id: "faqs", label: "Câu hỏi thường gặp", icon: HelpCircle },
    ],
  },
  {
    id: "care",
    labelVi: "Dịch vụ & Bảng giá",
    labelEn: "Services & Pricing",
    icon: Wrench,
    items: [
      { id: "services", label: "Dịch vụ", icon: Wrench },
      { id: "pricing", label: "Bảng giá", icon: DollarSign },
    ],
  },
  {
    id: "website",
    labelVi: "Giao diện Website",
    labelEn: "Website",
    icon: Image,
    items: [
      { id: "presentation", label: "Trang chủ, logo & banner", icon: Image },
      { id: "company", label: "Giới thiệu", icon: Globe },
      { id: "media", label: "Thư viện ảnh", icon: Image },
    ],
  },
]

export const portalItems: NavItem[] = [
  { id: "dashboard", label: "Tổng quan", icon: LayoutGrid },
  ...portalAccordionGroups.flatMap((group) => group.items),
  { id: "settings", label: "Cấu hình & giao hàng", icon: Settings },
]

function groupForSection(section: string): string | null {
  return portalAccordionGroups.find((g) => g.items.some((item) => item.id === section))?.id ?? null
}

function LayoutContent({
  section,
  children,
}: {
  section: string
  children: ReactNode
}) {
  const { isExpanded, isMobile, isMobileOpen, toggleSidebar, toggleMobileSidebar } =
    useSidebar()
  const { user, db, act, busy } = useShop()
  const { lang, toggleLang, theme, toggleTheme, t } = usePreferences()
  const [openGroup, setOpenGroup] = useState<string | null>(() => groupForSection(section) ?? "sales")
  const aside = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null),
    previous = useRef(section)

  useEffect(() => {
    const activeGroup = groupForSection(section)
    if (activeGroup) setOpenGroup(activeGroup)
  }, [section])

  const itemLabel = (id: string, fallback: string) =>
    t(`admin.nav.${id}` as TranslationKey) || fallback
  const foundItem = portalItems.find((item) => item.id === section)
  const title = foundItem
    ? itemLabel(foundItem.id, foundItem.label)
    : "Không tìm thấy trang"
  useEffect(() => {
    document.title = `${title} | TechZone Admin`
    if (previous.current !== section) {
      previous.current = section
      if (isMobileOpen) toggleMobileSidebar()
      document.querySelector<HTMLElement>("#portal-main")?.focus()
      window.scrollTo(0, 0)
    }
  }, [section, title, isMobileOpen, toggleMobileSidebar])
  useEffect(() => {
    if (!isMobileOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    aside.current?.querySelector<HTMLElement>("a,button")?.focus()
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        toggleMobileSidebar()
        return
      }
      if (event.key === "Tab") {
        const nodes = Array.from(
          aside.current?.querySelectorAll<HTMLElement>(
            "a[href],button:not(:disabled)",
          ) ?? [],
        )
        const first = nodes[0],
          last = nodes.at(-1)
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }
    document.addEventListener("keydown", keydown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", keydown)
      toggle.current?.focus()
    }
  }, [isMobileOpen])
  const logout = () =>
    void act(async () => {
      await api.logout()
      go("/login")
    })
  return (
    <div
      className={`ta-portal ${!isMobile && !isExpanded ? "ta-collapsed" : ""} ${
        isMobileOpen ? "ta-mobile-open" : ""
      }`}
    >
      <a
        className="ta-skip"
        href="#portal-main"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById("portal-main")?.focus()
        }}
      >
        Đến nội dung quản trị
      </a>
      {isMobileOpen && (
        <button
          tabIndex={-1}
          type="button"
          className="ta-backdrop"
          aria-label="Đóng menu quản trị"
          onClick={toggleMobileSidebar}
        />
      )}
      <aside
        ref={aside}
        id="portal-sidebar"
        className="ta-sidebar"
        aria-label="Menu quản trị"
        inert={isMobile && !isMobileOpen}
      >
        <div className="ta-sidebar-top">
          <NavLink
            className="ta-brand"
            to="/admin/dashboard"
            aria-label="TechZone - Tổng quan"
          >
            <span className="ta-brand-mark" aria-hidden="true">
              <Zap size={15} strokeWidth={2} />
            </span>
            <span className="ta-brand-text">
              TechZone
              <span className="ta-brand-sub">
                {t("admin.portalSubtitle")}
              </span>
            </span>
          </NavLink>
          {isMobile && (
            <button
              type="button"
              className="ta-close ta-mobile-close"
              aria-label="Đóng menu quản trị"
              onClick={toggleMobileSidebar}
            >
              <X size={18} />
            </button>
          )}
        </div>
        <nav aria-label="Chức năng quản trị" className="ta-accordion-nav">
          <NavLink
            to="/admin/dashboard"
            className="ta-nav-link"
            aria-label={itemLabel("dashboard", "Tổng quan")}
            aria-current={section === "dashboard" ? "page" : undefined}
            title={itemLabel("dashboard", "Tổng quan")}
          >
            <LayoutGrid size={16} strokeWidth={1.6} />
            <span className="ta-nav-label">{itemLabel("dashboard", "Tổng quan")}</span>
          </NavLink>

          {portalAccordionGroups.map((group) => {
            const GroupIcon = group.icon
            const isOpen = openGroup === group.id
            const hasActive = group.items.some((item) => item.id === section)
            const groupLabel = lang === "en" ? group.labelEn : group.labelVi
            const groupBadge = group.id === "sales" && db.metrics.pendingOrders > 0 ? db.metrics.pendingOrders : 0
            return (
              <div key={group.id} className={`ta-accordion-group ${isOpen ? "is-open" : ""}`}>
                <button
                  type="button"
                  className={`ta-accordion-trigger ${hasActive ? "has-active" : ""}`}
                  aria-expanded={isOpen}
                  aria-controls={`ta-group-${group.id}`}
                  onClick={() => {
                    if (!isMobile && !isExpanded) {
                      toggleSidebar()
                      setOpenGroup(group.id)
                      return
                    }
                    setOpenGroup(isOpen ? null : group.id)
                  }}
                  title={groupLabel}
                >
                  <GroupIcon size={16} strokeWidth={1.6} />
                  <span className="ta-nav-label">{groupLabel}</span>
                  {groupBadge > 0 && <span className="ta-nav-count">{groupBadge}</span>}
                  <span className="ta-accordion-chevron ta-nav-label">
                    {isOpen ? <ChevronDown size={14} strokeWidth={1.6} /> : <ChevronRight size={14} strokeWidth={1.6} />}
                  </span>
                </button>
                <div
                  id={`ta-group-${group.id}`}
                  className="ta-accordion-panel"
                  hidden={!isOpen}
                >
                  {group.items.map(({ id, label }) => {
                    const translated = itemLabel(id, label)
                    return (
                      <NavLink
                        to={`/admin/${id}`}
                        className="ta-nav-link ta-sub-link"
                        aria-label={translated}
                        aria-current={section === id ? "page" : undefined}
                        key={id}
                        title={translated}
                      >
                        <span className="ta-sub-dot" aria-hidden="true" />
                        <span className="ta-nav-label">{translated}</span>
                        {id === "orders" && db.metrics.pendingOrders > 0 && (
                          <span className="ta-nav-count">
                            {db.metrics.pendingOrders}
                          </span>
                        )}
                      </NavLink>
                    )
                  })}
                </div>
              </div>
            )
          })}

          <NavLink
            to="/admin/settings"
            className="ta-nav-link"
            aria-label={itemLabel("settings", "Cấu hình & giao hàng")}
            aria-current={section === "settings" ? "page" : undefined}
            title={itemLabel("settings", "Cấu hình & giao hàng")}
          >
            <Settings size={16} strokeWidth={1.6} />
            <span className="ta-nav-label">{itemLabel("settings", "Cấu hình & giao hàng")}</span>
          </NavLink>
        </nav>
        <div className="ta-sidebar-footer">
          <a className="ta-nav-link" href="/">
            <ExternalLink size={16} strokeWidth={1.6} />
            <span className="ta-nav-label">{t("admin.viewStore")}</span>
          </a>
        </div>
      </aside>
      <div className="ta-main" inert={isMobileOpen}>
        <header className="ta-header">
          <div className="ta-header-left">
            <button
              ref={toggle}
              type="button"
              className="ta-close"
              aria-label="Đóng/mở menu quản trị"
              aria-controls="portal-sidebar"
              aria-expanded={
                isMobile ? isMobileOpen : isExpanded
              }
              onClick={() =>
                isMobile ? toggleMobileSidebar() : toggleSidebar()
              }
            >
              {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="ta-breadcrumb">
              <span>{t("admin.breadcrumb")}</span>
              <h1>{title}</h1>
            </div>
          </div>
          <div className="ta-header-right">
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
            <IconButton
              className="ta-refresh"
              icon={<RefreshCw size={18} className={busy ? "ta-spin" : ""} />}
              aria-label={t("admin.reloadData")}
              variant="neutral"
              disabled={busy}
              onClick={() => void act(() => api.refresh())}
            />
            <details className="ta-user-menu">
              <summary aria-label="Tài khoản quản trị">
                {user && <UserAvatar user={user} />}
                <span className="ta-user-name">
                  <strong>{user?.name}</strong>
                  <small>{t("admin.roleLabel")}</small>
                </span>
                <ChevronDown size={16} />
              </summary>
              <div className="ta-user-dropdown">
                <a href="/account?tab=profile">{t("nav.profile")}</a>
                <a href="/">{t("admin.viewStore")}</a>
                <Button variant="subtle" disabled={busy} onClick={logout}>
                  {t("nav.logout")}
                </Button>
              </div>
            </details>
          </div>
        </header>
        <main id="portal-main" tabIndex={-1} className="ta-content">
          {busy && db.ready && (
            <div className="ta-busy-banner" role="status" aria-live="polite">
              <Loader2 size={15} className="ta-spin" aria-hidden="true" />
              <span>Đang tải dữ liệu…</span>
            </div>
          )}
          {db.error ? (
            <>
              <Alert
                variant="error"
                title="Chưa thể tải dữ liệu quản trị"
                message={db.error}
              />
              <Button
                disabled={busy}
                onClick={() => void act(() => api.refresh())}
              >
                Thử kết nối lại
              </Button>
            </>
          ) : !db.ready ? (
            <div className="ta-loading-screen" role="status" aria-live="polite">
              <Loader2 size={28} className="ta-spin" aria-hidden="true" />
              <span>Đang tải dữ liệu quản trị…</span>
            </div>
          ) : (
            children
          )}
        </main>
        <footer className="ta-footer">TechZone · Quản trị cửa hàng <span>© {new Date().getFullYear()} Copyright by Nguyễn Thanh Tùng</span></footer>
      </div>

    </div>
  )
}
export default function AppLayout(props: {
  section: string
  children: ReactNode
}) {
  return (
    <PortalContext.Provider value={true}>
      <SidebarProvider>
        <LayoutContent {...props} />
      </SidebarProvider>
    </PortalContext.Provider>
  )
}
