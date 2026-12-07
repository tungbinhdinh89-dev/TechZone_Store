import { Form } from "./fields"
import { useState } from "react"
import { Button } from "./tailadmin/controls"
import { InputField } from "./fields"
import { useShop } from "./shop-context"
import { api } from "./service"

export default function PasswordForm({ memberId }: { memberId?: string }) {
  const { act, busy } = useShop()
  const [current, setCurrent] = useState("")
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [error, setError] = useState("")
  return <Form validationAction={memberId ? "admin-password-reset" : "password-change"} className="surface form-stack" onSubmit={async (event) => {
    event.preventDefault()
    setError("")
    const saved = await act(
      () => memberId ? api.resetPassword(memberId, password, confirmation) : api.changePassword(current, password, confirmation),
      "Đã cập nhật mật khẩu và vô hiệu hóa các phiên đăng nhập cũ.",
    )
    if (saved) { setCurrent(""); setPassword(""); setConfirmation("") }
  }}>
    <div><h2 className="text-heading">{memberId ? "Đặt lại mật khẩu thành viên" : "Đổi mật khẩu"}</h2><p className="muted">Sử dụng mật khẩu riêng để bảo vệ tài khoản.</p></div>
    {!memberId && <InputField name="currentPassword" label="Mật khẩu hiện tại" type="password" required value={current} onChange={setCurrent} />}
    <InputField name="password" label="Mật khẩu mới" type="password" required value={password} onChange={setPassword} />
    <InputField name="passwordConfirmation" label="Xác nhận mật khẩu mới" type="password" required value={confirmation} onChange={setConfirmation} />
    {error && <p role="alert">{error}</p>}
    <div className="form-actions"><Button type="submit" disabled={busy}>Lưu mật khẩu</Button></div>
  </Form>
}
