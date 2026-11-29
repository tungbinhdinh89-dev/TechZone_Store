import { Form } from "./fields"
import { useEffect, useRef, useState } from "react"
import { Button } from "@figma/astraui"
import { api } from "./service"
import { useShop } from "./shop-context"
import UserAvatar from "./UserAvatar"

export default function AvatarForm() {
  const { user, busy, act } = useShop()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState("")
  const [error, setError] = useState("")
  const [checking, setChecking] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const selection = useRef(0)
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  useEffect(() => () => { selection.current += 1 }, [])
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
  return <Form validationAction={"avatar-upload"} className="surface form-stack avatar-form" aria-busy={checking || busy} onSubmit={async event => {
    event.preventDefault()
    if (!file || checking || busy) return
    setError("")
    const saved = await act(async () => {
      try { await api.uploadAvatar(file) }
      catch (failure) { setError(failure instanceof Error ? failure.message : "Không thể lưu ảnh."); throw failure }
    }, "Đã cập nhật ảnh đại diện.")
    if (saved) cancel()
  }}>
    <h3>Ảnh đại diện</h3>
    <div className="avatar-form-preview">{preview ? <img src={preview} alt="Xem trước ảnh đại diện mới" /> : <UserAvatar user={user} />}</div>
    <label htmlFor="avatar-image">Chọn ảnh đại diện mới</label>
    <input name="image" ref={input} id="avatar-image" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} aria-invalid={!!error} aria-describedby="avatar-help avatar-error" onChange={event => void choose(event.target.files?.[0])} />
    <p id="avatar-help" className="muted">JPG, PNG hoặc WebP, tối đa 5 MB và 2048 × 2048 pixel. Ảnh chỉ được cập nhật khi bấm Lưu.</p>
    <p role={error ? "alert" : "status"} id="avatar-error">{error || (checking ? "Đang kiểm tra ảnh…" : busy && file ? "Đang tải và lưu ảnh…" : "")}</p>
    <div className="form-actions"><Button type="button" variant="neutral" disabled={busy || (!file && !checking && !error)} onClick={cancel}>Hủy chọn ảnh</Button><Button type="submit" disabled={!file || busy || checking}>{busy && file ? "Đang lưu…" : "Lưu ảnh đại diện"}</Button></div>
  </Form>
}
