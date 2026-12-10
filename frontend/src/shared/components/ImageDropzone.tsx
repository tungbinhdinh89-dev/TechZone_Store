import { useId, useRef, useState } from "react"
import { UploadCloud } from "lucide-react"

type ImageDropzoneProps = {
  label: string
  multiple?: boolean
  disabled?: boolean
  hint?: string
  onFiles: (files: File[]) => void
}

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"]

export default function ImageDropzone({
  label,
  multiple = false,
  disabled = false,
  hint = "JPG, PNG, WebP · Tối đa 5 MB",
  onFiles,
}: ImageDropzoneProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState("")

  function handleSelection(rawList: FileList | null) {
    if (!rawList || rawList.length === 0) return
    const files = Array.from(rawList)
    const invalid = files.find((f) => !ACCEPTED_TYPES.includes(f.type))
    if (invalid) {
      setError("Chỉ hỗ trợ ảnh định dạng JPG, PNG hoặc WebP.")
      return
    }
    const oversized = files.find((f) => f.size > 5 * 1024 * 1024)
    if (oversized) {
      setError("Mỗi ảnh tải lên không được vượt quá 5 MB.")
      return
    }
    setError("")
    onFiles(multiple ? files : files.slice(0, 1))
    if (inputRef.current) inputRef.current.value = ""
  }

  return (
    <div className="tz-dropzone-wrap">
      <div
        className={`tz-dropzone ${dragging ? "is-dragging" : ""} ${disabled ? "is-disabled" : ""}`}
        onDragEnter={(e) => {
          e.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setDragging(false)
          }
        }}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          if (!disabled) handleSelection(e.dataTransfer.files)
        }}
        onClick={() => {
          if (!disabled) inputRef.current?.click()
        }}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
      >
        <UploadCloud size={22} className="tz-dropzone-icon" />
        <div className="tz-dropzone-text">
          <strong>{dragging ? "Thả ảnh vào đây để tải lên" : "Kéo thả ảnh vào đây hoặc bấm để chọn tệp"}</strong>
          <span>{disabled ? "Đang xử lý ảnh…" : hint}</span>
        </div>
        <input
          ref={inputRef}
          id={id}
          aria-label={label}
          type="file"
          multiple={multiple}
          accept="image/jpeg,image/png,image/webp"
          disabled={disabled}
          className="tz-sr-file"
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => handleSelection(e.target.files)}
        />
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
