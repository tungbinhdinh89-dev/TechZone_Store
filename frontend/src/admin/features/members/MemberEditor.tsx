import { Form } from "../../../shared/components/FormFields"
import { useState } from "react"
import { Button, Modal } from "../../ui/AdminControls"
import { InputField, TextareaField } from "../../../shared/components/FormFields"
import { useShop } from "../../../shared/state/shop-context"
import { api } from "../../../shared/api/service"
import type { User } from "../../../shared/types/store"

export default function MemberEditor({ member, onClose }: { member: User; onClose: () => void }) {
  const { act, busy } = useShop()
  const [values,setValues] = useState({id:member.id,name:member.name,email:member.email,phone:member.phone,address:member.address})
  const [error,setError] = useState("")
  function field(key: keyof typeof values, value: string) { setValues(current => ({...current,[key]:value})) }
  return <Modal isOpen onClose={() => { if (!busy) onClose() }} title={`Sửa thành viên: ${member.name}`} className="tz-modal">
    <Form validationAction={"admin-user-save"} className="form-stack" onSubmit={async event => {
      event.preventDefault()
      if (busy) return
      setError("")
      const saved=await act(async () => {
        try { await api.saveUser(values) } catch (failure) { setError(failure instanceof Error ? failure.message : "Không thể lưu tài khoản."); throw failure }
      },"Đã cập nhật thông tin thành viên.")
      if (saved) onClose()
    }}>
      <InputField name="name" label="Họ và tên" required minLength={2} maxLength={150} value={values.name} onChange={value=>field("name",value)} disabled={busy} />
      <InputField name="email" label="Email đăng nhập" type="email" required maxLength={254} value={values.email} onChange={value=>field("email",value)} disabled={busy} />
      <InputField name="phone" label="Số điện thoại" type="tel" maxLength={30} value={values.phone} onChange={value=>field("phone",value)} disabled={busy} />
      <TextareaField name="address" label="Địa chỉ" maxLength={2000} value={values.address} onChange={value=>field("address",value)} disabled={busy} />
      {error && <p role="alert">{error}</p>}
      <div className="form-actions"><Button type="button" variant="neutral" disabled={busy} onClick={onClose}>Hủy</Button><Button type="submit" disabled={busy}>{busy ? "Đang lưu…" : "Lưu thông tin"}</Button></div>
    </Form>
  </Modal>
}
