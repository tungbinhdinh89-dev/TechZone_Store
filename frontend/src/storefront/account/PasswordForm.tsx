import { Form } from "../../shared/components/FormFields"
import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Button } from "../../admin/ui/AdminControls"
import { InputField } from "../../shared/components/FormFields"
import { useShop } from "../../shared/state/shop-context"
import { api } from "../../shared/api/service"

export default function PasswordForm({ memberId }: { memberId?: string }) {
  const { act, busy } = useShop()
  const [current, setCurrent] = useState("")
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [showCurrent, setShowCurrent] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState("")
  const toggleBtn = (shown: boolean, flip: () => void, label: string) => (
    <button
      type="button"
      className="password-toggle"
      aria-label={shown ? `Ẩn ${label}` : `Hiện ${label}`}
      onClick={flip}
    >
      {shown ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  )
  return <Form validationAction={memberId ? "admin-password-reset" : "password-change"} className="surface form-stack" onSubmit={async (event) => {
    event.preventDefault()
    setError("")
    const saved = await act(
      () => memberId ? api.resetPassword(memberId, password, confirmation) : api.changePassword(current, password, confirmation),
      "Đã cập nhật mật khẩu và vô hiệu hóa các phiên đăng nhập cũ.",
    )
    if (saved) { setCurrent(""); setPassword(""); setConfirmation("") }
  }}>
    <div><h2 className="text-heading">{memberId ? "Đặt lại mật khẩu thành viên" : "Bảo mật tài khoản · Đổi mật khẩu"}</h2><p className="muted">Sử dụng mật khẩu mạnh để bảo vệ tài khoản của bạn.</p></div>
    {!memberId && (
      <div className="password-field">
        <InputField name="currentPassword" label="Mật khẩu hiện tại" type={showCurrent ? "text" : "password"} required value={current} onChange={setCurrent} />
        {toggleBtn(showCurrent, () => setShowCurrent((v) => !v), "mật khẩu hiện tại")}
      </div>
    )}
    <div className="password-field">
      <InputField name="password" label="Mật khẩu mới" type={showPassword ? "text" : "password"} required value={password} onChange={setPassword} />
      {toggleBtn(showPassword, () => setShowPassword((v) => !v), "mật khẩu mới")}
    </div>
    <div className="password-field">
      <InputField name="passwordConfirmation" label="Xác nhận mật khẩu mới" type={showConfirm ? "text" : "password"} required value={confirmation} onChange={setConfirmation} />
      {toggleBtn(showConfirm, () => setShowConfirm((v) => !v), "xác nhận mật khẩu")}
    </div>
    {error && <p role="alert">{error}</p>}
    <div className="form-actions"><Button type="submit" disabled={busy}>Lưu mật khẩu</Button></div>
  </Form>
}
