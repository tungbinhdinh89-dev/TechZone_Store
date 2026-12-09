import { useState } from "react"
import { User as UserIcon } from "lucide-react"
import type { User } from "../types/store"

export default function UserAvatar({ user, className = "" }: { user: User; className?: string }) {
  const [failed, setFailed] = useState("")
  return <span className={`user-avatar ${className}`}>
    {user.avatar && failed !== user.avatar
      ? <img src={user.avatar} alt={`Ảnh đại diện của ${user.name}`} onError={() => setFailed(user.avatar ?? "")} />
      : <UserIcon size={24} aria-hidden="true" />}
  </span>
}
