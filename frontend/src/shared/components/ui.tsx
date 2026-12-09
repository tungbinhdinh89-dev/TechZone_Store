import type { ReactNode, ComponentProps } from "react"

import { IconButton } from "@figma/astraui"

import {
  Cpu,
  CircuitBoard,
  Monitor,
  MemoryStick,
  HardDrive,
  Power,
  PcCase,
  Fan,
  Keyboard,
  Gamepad2,
  ShoppingCart,
  Heart,
  ChevronRight,
  Minus,
  Plus,
  PackageSearch,
} from "lucide-react"

import { money, type Product } from "../types/store"

import { api } from "../api/service"
import { usePortal } from "../../admin/layout/portal-context"
import { publicHref } from "../utils/routing"
import { usePreferences } from "../state/preferences"

export const categoryIcons = {
  cpu: Cpu,

  mainboard: CircuitBoard,

  gpu: Monitor,

  ram: MemoryStick,

  ssd: HardDrive,

  psu: Power,

  case: PcCase,

  cooling: Fan,

  monitor: Monitor,

  accessories: Keyboard,

  pc: Gamepad2,
}

function hrefFor(path: string) {
  const id = /^\/product\/([1-9][0-9]*)$/.exec(path)?.[1]
  return publicHref(path, api.snapshot().products.find(p => p.id === id)?.slug)
}
export function go(path: string, href = hrefFor(path)) {
  if (window.location.hash.startsWith('#/') && !/^\/(?:api\/)?admin(?:[/?]|$)/.test(path)) window.location.hash = path
  else { window.history.pushState({ techzoneRoute: path }, '', href); window.dispatchEvent(new PopStateEvent('popstate')) }

  window.scrollTo({ top: 0, behavior: "smooth" })
}

export function Title({
  children,

  sub,

  action,
  level,
}: {
  children: ReactNode

  sub?: string

  action?: ReactNode
  level?: 1 | 2
}) {
  const portal = usePortal()
  const headingLevel = level ?? (portal ? 2 : 1)
  const Heading = headingLevel === 1 ? 'h1' : 'h2'
  return (
    <div className="section-title">
      <div>
        <Heading className="text-title">
          {children}
        </Heading>
        {sub && <p className="text-label-sm muted mt-xs">{sub}</p>}
      </div>
      {action}
    </div>
  )
}

export function NavLink({
  to,

  children,

  className = "",
  href,
  ...props
}: Omit<ComponentProps<'a'>, 'href'> & {
  to: string

  children: ReactNode

  className?: string
  href?: string
}) {
  const targetHref = href ? publicHref(href) : hrefFor(to)
  return (
    <a
      {...props}
      href={targetHref}
      className={`text-link ${className}`}
      onClick={event => {
        props.onClick?.(event)
        if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && (!props.target || props.target === '_self')) { event.preventDefault(); go(to, targetHref) }
      }}
    >
      {children}
    </a>
  )
}

// Navigation keeps the visual button API while exposing a real crawlable href.
export function NavigationButton({variant='primary',size,iconStart,iconEnd,disabled,children,className='',...props}: Omit<ComponentProps<typeof NavLink>,'onClick'> & {variant?:string;size?:string;iconStart?:ReactNode;iconEnd?:ReactNode;disabled?:boolean}) {
  return <NavLink {...props} aria-disabled={disabled || undefined} tabIndex={disabled?-1:props.tabIndex} onClick={event=>{if(disabled)event.preventDefault()}} className={`navigation-button navigation-button-${variant} ${size==='small'?'navigation-button-small':''} ${className}`}>
    {iconStart}{children}{iconEnd}
  </NavLink>
}

export function ProductImage({
  product,

  className = "",
}: {
  product: Pick<Product, "image" | "name" | "category">

  className?: string
}) {
  const Fallback =
    categoryIcons[(product.category as keyof typeof categoryIcons)] ?? Monitor

  return (
    <span className={`product-visual ${className}`}>
      <Fallback className="product-fallback" strokeWidth={1} />
      {product.image && <img
        src={product.image.replace(
          /^\/images\/([a-z-]+)\.png$/,

          "/images/$1.webp",
        )}
        alt={product.name}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.hidden = true
        }}
      />}
    </span>
  )
}

export function ProductCard({
  product,

  add,

  favorite,

  liked,
}: {
  product: Product

  add: () => void

  favorite: () => void

  liked: boolean
}) {
  const { t } = usePreferences()
  const discount =
    product.oldPrice > product.price
      ? Math.round((1 - product.price / product.oldPrice) * 100)
      : 0

  return (
    <article className="product-card">
      <div className="product-top">
        <div className="product-badges">
          <span className={`stock product-stock-badge ${product.stock ? "" : "out"}`}>
            <span className="status-dot" />
            {product.stock ? t("product.inStock") : t("product.outOfStock")}
          </span>
          {discount > 0 && <span className="discount">-{discount}%</span>}
        </div>
        <IconButton
          variant="subtle"
          size="small"
          aria-label={liked ? t("product.favoriteRemove") : t("product.favoriteAdd")}
          className={liked ? "favorite is-liked" : "favorite"}
          icon={<Heart size={20} fill={liked ? "currentColor" : "none"} />}
          onClick={favorite}
        />
      </div>
      <NavLink to={`/product/${product.id}`} href={publicHref(`/product/${product.id}`,product.slug)}
        className="product-image-button"
      >
        <ProductImage product={product} />
      </NavLink>
      <div className="product-brand">{product.brand}</div>
      <h2 className="product-name-heading"><NavLink to={`/product/${product.id}`} href={publicHref(`/product/${product.id}`,product.slug)}
        className="product-name"
      >
        {product.name}
      </NavLink></h2>
      <div className="product-specs">
        {product.specs.slice(0, 3).map((spec) => (
          <span key={spec}>{spec}</span>
        ))}
      </div>
      <div className="product-pricing">
        <div className="price">{money(product.price)}</div>
        {product.oldPrice > product.price && (
          <div className="price-old">{money(product.oldPrice)}</div>
        )}
      </div>
      <div className="product-warranty">{t("product.warranty")}</div>
      <button
        type="button"
        aria-label={`${t("product.addToCart")}: ${product.name}`}
        className="add-cart-cta add-cart"
        onClick={add}
        disabled={!product.stock}
      >
        <ShoppingCart size={16} />
        <span>{product.stock ? t("product.addToCart") : t("product.temporarilyOut")}</span>
      </button>
    </article>
  )
}

export function Quantity({
  value,

  change,

  max,
}: {
  value: number

  change: (n: number) => void

  max: number
}) {
  return (
    <div className="quantity">
      <IconButton
        size="small"
        variant="subtle"
        aria-label="Giảm số lượng"
        disabled={value <= 1}
        onClick={() => change(value - 1)}
        icon={<Minus size={14} />}
      />
      <span>{value}</span>
      <IconButton
        size="small"
        variant="subtle"
        aria-label="Tăng số lượng"
        disabled={value >= max}
        onClick={() => change(value + 1)}
        icon={<Plus size={14} />}
      />
    </div>
  )
}

export function Empty({
  title,

  body,

  action,
}: {
  title: string

  body: string

  action?: ReactNode
}) {
  return (
    <div className="empty">
      <PackageSearch size={48} strokeWidth={1} />
      <h2 className="text-heading">
        {title}
      </h2>
      <p className="muted">{body}</p>
      {action}
    </div>
  )
}

export function Breadcrumb({ name }: { name: string }) {
  const { t } = usePreferences()
  return (
    <div className="breadcrumb">
      <NavLink to="/">{t("nav.home")}</NavLink>
      <ChevronRight size={14} />
      <span>{name}</span>
    </div>
  )
}

export function categoryName(id: string) {
  return api.snapshot().categories.find((c) => c.id === id)?.short ?? id
}
