import { useState } from "react"
import { Button, Modal } from "@figma/astraui"
import { InputField, TextareaField } from "./fields"
import { useShop } from "./shop-context"
import { api } from "./service"
import type { User } from "./data"

export default function MemberEditor({ member, onClose }: { member: User; onClose: () => void }) {
  const { act, busy } = useShop()
  const [values,setValues] = useState({id:member.id,name:member.name,email:member.email,phone:member.phone,address:member.address})
  const [error,setError] = useState("")
  function field(key: keyof typeof values, value: string) { setValues(current => ({...current,[key]:value})) }
  return <Modal isOpen onClose={() => { if (!busy) onClose() }} title={`Sửa thành viên: ${member.name}`} className="tz-modal">
    <form className="form-stack" onSubmit={async event => {
      event.preventDefault()
      if (busy) return
      const phone=values.phone.replace(/\s+/g,"")
      if (values.name.trim().length < 2 || values.name.trim().length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) || values.email.trim().length > 254 || values.phone.trim().length > 30 || (phone && !/^(0|\+84)[0-9]{9,10}$/.test(phone)) || values.address.trim().length > 2000) {
        setError("Kiểm tra tên, email, số điện thoại và địa chỉ hợp lệ."); return
      }
      setError("")
      const saved=await act(async () => {
        try { await api.saveUser(values) } catch (failure) { setError(failure instanceof Error ? failure.message : "Không thể lưu tài khoản."); throw failure }
      },"Đã cập nhật thông tin thành viên.")
      if (saved) onClose()
    }}>
      <InputField label="Họ và tên" required minLength={2} maxLength={150} value={values.name} onChange={value=>field("name",value)} disabled={busy} />
      <InputField label="Email đăng nhập" type="email" required maxLength={254} value={values.email} onChange={value=>field("email",value)} disabled={busy} />
      <InputField label="Số điện thoại" type="tel" maxLength={30} value={values.phone} onChange={value=>field("phone",value)} disabled={busy} />
      <TextareaField label="Địa chỉ" maxLength={2000} value={values.address} onChange={value=>field("address",value)} disabled={busy} />
      {error && <p role="alert">{error}</p>}
      <div className="form-actions"><Button type="button" variant="neutral" disabled={busy} onClick={onClose}>Hủy</Button><Button type="submit" disabled={busy}>{busy ? "Đang lưu…" : "Lưu thông tin"}</Button></div>
    </form>
  </Modal>
}
