import { createPortal } from "react-dom"
import { CheckCircle2, AlertCircle, X } from "lucide-react"

export default function Notification({ notice, onDismiss }: {
  notice: { text: string; error: boolean } | null
  onDismiss: () => void
}) {
  if (!notice) return null
  const Icon = notice.error ? AlertCircle : CheckCircle2
  return createPortal(
    <div className="notification-region" aria-label="Thông báo">
      <div className={`notification ${notice.error ? "notification-error" : "notification-success"}`} role={notice.error ? "alert" : "status"} aria-atomic="true">
        <Icon size={22} aria-hidden="true" />
        <div><strong>{notice.error ? "Không thể thực hiện" : "Thành công"}</strong><p>{notice.text}</p></div>
        <button type="button" aria-label="Đóng thông báo" onClick={onDismiss}><X size={18} /></button>
      </div>
    </div>, document.body,
  )
}
