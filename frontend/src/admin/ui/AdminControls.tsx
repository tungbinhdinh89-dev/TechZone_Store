import {
  useEffect,
  useId,
  useRef,
  type ComponentProps,
} from "react"
import { createPortal } from "react-dom"
import * as Astra from "@figma/astraui"
import { X } from "lucide-react"
import TailButton from "./tailadmin/upstream/Button"
import TailBadge from "./tailadmin/upstream/Badge"
import { usePortal } from "../layout/portal-context"

// Preserve the store's component API while the portal uses TailAdmin primitives.
export function Button(props: ComponentProps<typeof Astra.Button>) {
  const portal = usePortal()
  if (!portal) return <Astra.Button {...props} />
  const { variant, size, iconStart, iconEnd, children, ...rest } = props
  return (
    <TailButton
      {...rest}
      size={size === "small" ? "sm" : "md"}
      variant={variant === "neutral" ? "outline" : "primary"}
      startIcon={iconStart}
      endIcon={iconEnd}
      className={`ta-button ${
        variant === "subtle" ? "ta-button-ghost" : variant === "neutral" ? "ta-button-neutral" : "ta-button-primary"
      } ${rest.className ?? ""}`}
    >
      {children}
    </TailButton>
  )
}
export function IconButton({
  icon,
  ...props
}: ComponentProps<typeof Astra.IconButton>) {
  const portal = usePortal()
  const label = String(props["aria-label"] ?? "")
  const tone = label.startsWith("Xóa") ? "ta-action-danger" : /^(Sửa|Chỉnh sửa)/.test(label) ? "ta-action-edit" : ""
  return portal ? (
    <Button {...props} title={props.title ?? label} className={`ta-icon-button ${tone} ${props.className ?? ""}`}>
      {icon}
    </Button>
  ) : (
    <Astra.IconButton {...props} icon={icon} />
  )
}
export function Badge(props: ComponentProps<typeof Astra.Badge>) {
  const portal = usePortal()
  const colors = {
    success: "success",
    warning: "warning",
    error: "error",
    danger: "error",
    brand: "primary",
    secondary: "light",
    info: "info",
  } as const
  return portal ? (
    <span className={`ta-badge ta-badge-${props.variant ?? "brand"}`}><TailBadge
      color={colors[(props.variant as keyof typeof colors)] ?? "primary"}
    >
      {props.label}
    </TailBadge></span>
  ) : (
    <span className={`badge inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-label-sm font-medium ${
      ({default:'bg-brand-tertiary text-text-primary',success:'bg-success text-surface-darkest',warning:'bg-warning text-surface-darkest',danger:'bg-danger text-surface-darkest',brand:'bg-brand-primary text-white',secondary:'bg-brand-secondary text-text-primary'})[props.variant ?? 'default']
    } ${props.className ?? ''}`}>
      {props.label}
      {props.removable && <button type="button" onClick={props.onRemove} aria-label={`Bỏ bộ lọc ${props.label ?? ''}`}><X size={12} /></button>}
    </span>
  )
}
export function SelectField(
  props: ComponentProps<typeof Astra.SelectField> & { "aria-label"?: string },
) {
  const portal = usePortal(),
    id = useId()
  if (!portal) return <Astra.SelectField {...props} />
  const { label, options, onChange, value, disabled, className } = props
  return (
    <div className={`ta-field ${className ?? ""}`}>
      {label && <label htmlFor={id}>{label}</label>}
      <select
        id={id}
        aria-label={props["aria-label"] ?? label ?? "Lọc trạng thái"}
        className="ta-input"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
export function Checkbox({label,description,className,id:providedId,onChange,...props}: ComponentProps<typeof Astra.Checkbox>) {
  const portal = usePortal(),
    id = useId()
  const inputId = providedId ?? id
  return (
    <label className={`${portal ? 'ta-checkbox' : 'tz-checkbox'} ${className ?? ''}`} htmlFor={inputId}>
      <input
        {...props}
        id={inputId}
        type="checkbox"
        onChange={(event) => onChange?.(event.target.checked)}
      />
      <span>{label}{description && <span className="block muted">{description}</span>}</span>
    </label>
  )
}

// TailAdmin modal styling with native dialog focus trapping, Escape and focus restore.
// Adapted from components/ui/modal/index.tsx at the revision in REVISION.
export function Modal(props: ComponentProps<typeof Astra.Modal>) {
  const portal = usePortal()
  return portal ? <PortalModal {...props} /> : <Astra.Modal {...props} />
}
function PortalModal({
  isOpen,
  onClose,
  title,
  children,
  footer,
  className,
}: ComponentProps<typeof Astra.Modal>) {
  const ref = useRef<HTMLDialogElement>(null),
    id = useId()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (isOpen && !dialog.open) {
      dialog.showModal()
      const previous = document.body.style.overflow
      document.body.style.overflow = "hidden"
      return () => {
        dialog.close()
        document.body.style.overflow = previous
      }
    }
  }, [isOpen])
  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={id}
      className={`ta-dialog ${className ?? ""}`}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const rect = event.currentTarget.getBoundingClientRect()
          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          )
            onClose()
        }
      }}
    >
      <div className="ta-dialog-header">
        <h2 id={id}>{title}</h2>
        <button
          type="button"
          aria-label="Đóng hộp thoại"
          className="ta-close"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>
      <div className="ta-dialog-body">{isOpen && children}</div>
      {footer && <div className="form-actions ta-dialog-footer">{footer}</div>}
    </dialog>,
    document.body,
  )
}
export default Button
