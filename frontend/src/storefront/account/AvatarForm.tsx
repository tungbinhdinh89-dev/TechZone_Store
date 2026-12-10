import { Form } from "../../shared/components/FormFields"
import { useEffect, useRef, useState } from "react"
import { Button } from "@figma/astraui"
import { api } from "../../shared/api/service"
import { useShop } from "../../shared/state/shop-context"
import { Camera, Trash2, Upload } from "lucide-react"
import UserAvatar from "../../shared/components/UserAvatar"

export default function AvatarForm() {
  const { user, busy, act } = useShop()
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState("")
  const [error, setError] = useState("")
  const [checking, setChecking] = useState(false)
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const selection = useRef(0)
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  useEffect(() => () => { selection.current += 1 }, [])
  useEffect(() => {
    if (!open) return
    const close = (event: PointerEvent) => { if (!menu.current?.contains(event.target as Node)) setOpen(false) }
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); menu.current?.querySelector<HTMLButtonElement>("button")?.focus() } }
    document.addEventListener("pointerdown", close)
    document.addEventListener("keydown", escape)
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", escape) }
  }, [open])
  function cancel() {
    selection.current += 1
    setFile(null); setPreview(""); setError(""); setChecking(false)
    if (input.current) input.current.value = ""
  }
  async function choose(candidate?: File) {
    cancel()
    if (!candidate) return
    const version = selection.current
    const extension = candidate.name.split('.').pop()?.toLowerCase()
    const allowed = { 'image/jpeg': ['jpg','jpeg'], 'image/png': ['png'], 'image/webp': ['webp'] }[candidate.type]
    if (!allowed || !allowed.includes(extension ?? "")) {
      setError("Chỉ nhận ảnh JPG, PNG hoặc WebP."); return
    }
    if (candidate.size < 1 || candidate.size > 5 * 1024 * 1024) { setError("Ảnh phải từ 1 byte đến 5 MB."); return }
    setChecking(true)
    const url = URL.createObjectURL(candidate)
    try {
      const image = new Image()
      await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = reject; image.src = url })
      if (image.naturalWidth > 2048 || image.naturalHeight > 2048) throw new Error("Ảnh đại diện tối đa 2048 × 2048 pixel.")
      if (version !== selection.current) { URL.revokeObjectURL(url); return }
      setFile(candidate); setPreview(url)
    } catch (failure) {
      URL.revokeObjectURL(url)
      if (version === selection.current) setError(failure instanceof Error ? failure.message : "Ảnh bị hỏng hoặc không giải mã được.")
    } finally { if (version === selection.current) setChecking(false) }
  }
  if (!user) return null
  return <Form
    validationAction={"avatar-upload"}
    className={`surface form-stack avatar-form ${dragging ? "is-dragging" : ""}`}
    aria-busy={checking || busy}
    onDragEnter={(e) => { e.preventDefault(); if (!busy && !checking) setDragging(true) }}
    onDragOver={(e) => { e.preventDefault(); if (!busy && !checking) setDragging(true) }}
    onDragLeave={(e) => { e.preventDefault(); if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false) }}
    onDrop={(e) => { e.preventDefault(); setDragging(false); if (!busy && !checking) void choose(e.dataTransfer.files?.[0]) }}
    onSubmit={async event => {
    event.preventDefault()
    if (!file || checking || busy) return
    setError("")
    const saved = await act(async () => {
      try { await api.uploadAvatar(file) }
      catch (failure) { setError(failure instanceof Error ? failure.message : "Không thể lưu ảnh."); throw failure }
    }, "Đã cập nhật ảnh đại diện.")
    if (saved) cancel()
  }}>
    <div className="profile-avatar-header">
      <div className="avatar-picker" ref={menu} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false) }}>
        <button className="avatar-trigger" type="button" aria-label="Tùy chọn ảnh đại diện" aria-expanded={open} aria-controls="avatar-options" disabled={busy || checking} onClick={() => setOpen(!open)}>
          <span className="avatar-form-preview">{preview ? <img src={preview} alt="Xem trước ảnh đại diện mới" /> : <UserAvatar user={user} />}</span>
          <span className="avatar-camera"><Camera size={16} /></span>
        </button>
        {open && <div className="avatar-options" id="avatar-options">
          <button type="button" onClick={() => { setOpen(false); input.current?.click() }}><Upload size={16} /> Thay đổi ảnh đại diện</button>
          <button type="button" className="avatar-delete" disabled={!user.avatar || busy} onClick={async () => {
            setOpen(false)
            const saved = await act(() => api.deleteAvatar(), "Đã xóa ảnh đại diện.")
            if (saved) cancel()
          }}><Trash2 size={16} /> Xóa ảnh đại diện</button>
        </div>}
      </div>
      <div className="profile-avatar-copy">
        <h2 className="text-heading">Ảnh đại diện</h2>
        <p className="fine">Kéo thả ảnh vào khung này hoặc bấm chọn · JPG, PNG, WebP · Tối đa 5 MB</p>
        <div className="avatar-inline-actions">
          <Button
            type="button"
            variant="neutral"
            size="small"
            disabled={busy || checking}
            onClick={() => input.current?.click()}
          >
            <Upload size={15} /> Đổi ảnh đại diện
          </Button>
          {user.avatar && (
            <Button
              type="button"
              variant="subtle"
              size="small"
              disabled={busy || checking}
              onClick={async () => {
                const saved = await act(() => api.deleteAvatar(), "Đã xóa ảnh đại diện.")
                if (saved) cancel()
              }}
            >
              <Trash2 size={15} /> Xóa ảnh
            </Button>
          )}
        </div>
      </div>
    </div>
    <input hidden name="image" ref={input} id="avatar-image" aria-label="Chọn ảnh đại diện mới" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} aria-invalid={!!error} aria-describedby="avatar-error" onChange={event => void choose(event.target.files?.[0])} />
    {(error || checking) && <p role={error ? "alert" : "status"} id="avatar-error">{error || "Đang kiểm tra ảnh…"}</p>}
    {file && <div className="avatar-save"><p className="muted">Ảnh mới chưa được lưu.</p><div className="form-actions"><Button type="button" variant="neutral" disabled={busy} onClick={cancel}>Hủy</Button><Button type="submit" disabled={busy || checking}>{busy ? "Đang lưu…" : "Lưu ảnh đại diện"}</Button></div></div>}
  </Form>
}
