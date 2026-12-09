// Adapted from TailAdmin Free src/layout/{AppLayout,AppSidebar,AppHeader,Backdrop}.tsx.
// React Router Outlet/nav replaced with TechZone's clean routes and PHP session.
import { useEffect, useRef, type ReactNode } from "react"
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
  LogOut,
  ExternalLink,
  ChevronDown,
  RefreshCw,
  Sun,
  Moon,
} from "lucide-react"
import { usePreferences, type TranslationKey } from "../preferences"
import { SidebarProvider, useSidebar } from "./upstream/SidebarContext"
import Alert from "./upstream/Alert"
import { PortalContext } from "./PortalContext"
import { Button, IconButton } from "./controls"
import { useShop } from "../shop-context"
import { api } from "../service"
import { go, NavLink } from "../ui"
import UserAvatar from "../UserAvatar"

export const portalGroups = [
  {
    label: "Cửa hàng",
    items: [
      { id: "dashboard", label: "Tổng quan", icon: LayoutGrid },
      { id: "products", label: "Sản phẩm", icon: Package },
      { id: "categories", label: "Danh mục", icon: LayoutGrid },
      { id: "orders", label: "Đơn hàng", icon: ShoppingCart },
      { id: "carts", label: "Giỏ hàng", icon: ShoppingCart },
      { id: "users", label: "Thành viên", icon: Users },
    ],
  },
  {
    label: "Nội dung",
    items: [
      { id: "articles", label: "Bài viết & SEO", icon: FileText },
      { id: "comments", label: "Bình luận", icon: MessageCircle },
      { id: "contacts", label: "Liên hệ", icon: Mail },
      { id: "faqs", label: "Câu hỏi thường gặp", icon: HelpCircle },
    ],
  },
  {
    label: "Website",
    items: [
      { id: "presentation", label: "Trang chủ, logo & banner", icon: Image },
      { id: "company", label: "Giới thiệu", icon: Globe },
      { id: "services", label: "Dịch vụ", icon: Wrench },
      { id: "pricing", label: "Bảng giá", icon: DollarSign },
      { id: "media", label: "Thư viện ảnh", icon: Image },
      { id: "settings", label: "Cấu hình & giao hàng", icon: Settings },
    ],
  },
]
export const portalItems = portalGroups.flatMap((group) => group.items)

function LayoutContent({
  section,
  children,
}: {
  section: string
  children: ReactNode
}) {
  const { isExpanded, isMobileOpen, toggleSidebar, toggleMobileSidebar } =
    useSidebar()
  const { user, db, act, busy } = useShop()
  const { lang, toggleLang, theme, toggleTheme, t } = usePreferences()
  const aside = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null),
    previous = useRef(section)
  const groupKeys: Record<string, TranslationKey> = {
    "Cửa hàng": "admin.groupStore",
    "Nội dung": "admin.groupContent",
    Website: "admin.groupWebsite",
  }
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
      className={`ta-portal ${isExpanded ? "" : "ta-collapsed"} ${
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
        inert={!isMobileOpen && window.innerWidth < 1024}
      >
        <NavLink
          className="ta-brand"
          to="/admin/dashboard"
          aria-label="TechZone - Tổng quan"
        >
          <Zap size={28} fill="currentColor" />
          <span>
            TechZone
            <span className="text-xs block font-medium text-gray-500">
              {t("admin.portalSubtitle")}
            </span>
          </span>
        </NavLink>
        <nav aria-label="Chức năng quản trị">
          {portalGroups.map((group) => (
            <div key={group.label}>
              <h2 className="ta-menu-title">{groupKeys[group.label] ? t(groupKeys[group.label]) : group.label}</h2>
              {group.items.map(({ id, label, icon: Icon }) => {
                const translated = itemLabel(id, label)
                return (
                <NavLink
                  to={`/admin/${id}`}
                  className="ta-nav-link"
                  aria-label={translated}
                  aria-current={section === id ? "page" : undefined}
                  key={id}
                  title={translated}
                >
                  <Icon size={20} />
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
          ))}
        </nav>
        <div className="ta-sidebar-footer">
          <a className="ta-nav-link" href="/">
            <ExternalLink size={20} />
            <span className="ta-nav-label">{t("admin.viewStore")}</span>
          </a>
          <Button
            variant="subtle"
            iconStart={<LogOut size={18} />}
            disabled={busy}
            onClick={logout}
          >
            <span className="ta-nav-label">{t("nav.logout")}</span>
          </Button>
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
                window.innerWidth < 1024 ? isMobileOpen : isExpanded
              }
              onClick={() =>
                window.innerWidth >= 1024
                  ? toggleSidebar()
                  : toggleMobileSidebar()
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
              icon={<RefreshCw size={18} />}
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
