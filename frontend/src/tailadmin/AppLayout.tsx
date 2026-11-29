// Adapted from TailAdmin Free src/layout/{AppLayout,AppSidebar,AppHeader,Backdrop}.tsx.
// React Router Outlet/nav replaced with TechZone's existing hash routes and PHP session.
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
} from "lucide-react"
import { SidebarProvider, useSidebar } from "./upstream/SidebarContext"
import Alert from "./upstream/Alert"
import { PortalContext } from "./PortalContext"
import { Button, IconButton } from "./controls"
import { useShop } from "../shop-context"
import { api } from "../service"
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
  const { user, db, act, busy, notice, setNotice } = useShop()
  const aside = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null),
    previous = useRef(section)
  const title =
    portalItems.find((item) => item.id === section)?.label ??
    "Không tìm thấy trang"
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
      window.location.hash = "/login"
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
        <a
          className="ta-brand"
          href="#/admin/dashboard"
          aria-label="TechZone - Tổng quan"
        >
          <Zap size={28} fill="currentColor" />
          <span>
            TechZone
            <span className="text-xs block font-medium text-gray-500">
              TRANG QUẢN TRỊ
            </span>
          </span>
        </a>
        <nav aria-label="Chức năng quản trị">
          {portalGroups.map((group) => (
            <div key={group.label}>
              <h2 className="ta-menu-title">{group.label}</h2>
              {group.items.map(({ id, label, icon: Icon }) => (
                <a
                  href={`#/admin/${id}`}
                  className="ta-nav-link"
                  aria-label={label}
                  aria-current={section === id ? "page" : undefined}
                  key={id}
                  title={label}
                >
                  <Icon size={20} />
                  <span className="ta-nav-label">{label}</span>
                  {id === "orders" && db.metrics.pendingOrders > 0 && (
                    <span className="ta-nav-count">
                      {db.metrics.pendingOrders}
                    </span>
                  )}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className="ta-sidebar-footer">
          <a className="ta-nav-link" href="/#/">
            <ExternalLink size={20} />
            <span className="ta-nav-label">Xem cửa hàng</span>
          </a>
          <Button
            variant="subtle"
            iconStart={<LogOut size={18} />}
            disabled={busy}
            onClick={logout}
          >
            <span className="ta-nav-label">Đăng xuất</span>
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
              <span>Quản trị /</span>
              <h1>{title}</h1>
            </div>
          </div>
          <div className="ta-header-right">
            <IconButton
              className="ta-refresh"
              icon={<RefreshCw size={18} />}
              aria-label="Tải lại dữ liệu"
              variant="neutral"
              disabled={busy}
              onClick={() => void act(() => api.refresh())}
            />
            <details className="ta-user-menu">
              <summary aria-label="Tài khoản quản trị">
                {user && <UserAvatar user={user} />}
                <span className="ta-user-name">
                  <strong>{user?.name}</strong>
                  <small>Quản trị viên</small>
                </span>
                <ChevronDown size={16} />
              </summary>
              <div className="ta-user-dropdown">
                <a href="#/account?tab=profile">Thông tin cá nhân & avatar</a>
                <a href="/#/">Xem cửa hàng</a>
                <Button variant="subtle" disabled={busy} onClick={logout}>
                  Đăng xuất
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
        <footer className="ta-footer">TechZone · Quản trị cửa hàng</footer>
      </div>
      {notice && (
        <div className="ta-notice" role={notice.error ? "alert" : "status"}>
          <Alert
            variant={notice.error ? "error" : "success"}
            title={notice.error ? "Không thể thực hiện" : "Đã hoàn tất"}
            message={notice.text}
          />
          <button
            className="ta-close"
            aria-label="Đóng thông báo"
            onClick={() => setNotice(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}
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
