import { useId, useRef, useState } from "react"
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  Minus,
  Eye,
  Columns2,
  Edit3,
} from "lucide-react"
import RichTextContent from "../../shared/components/RichTextContent"

type RichTextEditorProps = {
  name: string
  label: string
  value: string
  required?: boolean
  rows?: number
  onChange: (value: string) => void
}

type EditorMode = "edit" | "split" | "preview"

export default function RichTextEditor({
  name,
  label,
  value,
  required = false,
  rows = 9,
  onChange,
}: RichTextEditorProps) {
  const id = useId()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [mode, setMode] = useState<EditorMode>("edit")

  function applyWrap(prefix: string, suffix = "", placeholder = "Nội dung") {
    const el = textareaRef.current
    if (!el) {
      onChange(`${value}${prefix}${placeholder}${suffix}`)
      return
    }
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = value.slice(start, end) || placeholder
    const next = value.slice(0, start) + prefix + selected + suffix + value.slice(end)
    onChange(next)
    requestAnimationFrame(() => {
      el.focus()
      const cursorStart = start + prefix.length
      el.setSelectionRange(cursorStart, cursorStart + selected.length)
    })
  }

  function applyLinePrefix(prefix: string, placeholder = "Mục nội dung") {
    const el = textareaRef.current
    if (!el) {
      onChange(`${value}\n${prefix}${placeholder}`)
      return
    }
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = value.slice(start, end) || placeholder
    const formatted = selected
      .split("\n")
      .map((line, i) => (prefix === "1. " ? `${i + 1}. ${line}` : `${prefix}${line}`))
      .join("\n")
    const needsLeadingNewline = start > 0 && value[start - 1] !== "\n" ? "\n" : ""
    const next = value.slice(0, start) + needsLeadingNewline + formatted + value.slice(end)
    onChange(next)
    requestAnimationFrame(() => {
      el.focus()
      const pos = start + needsLeadingNewline.length + formatted.length
      el.setSelectionRange(pos, pos)
    })
  }

  return (
    <div className="ta-field tz-wysiwyg">
      <div className="tz-wysiwyg-label-row">
        <label htmlFor={id}>
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
        <div className="tz-wysiwyg-modes" role="tablist" aria-label="Chế độ trình soạn thảo">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "edit"}
            className={mode === "edit" ? "is-active" : ""}
            onClick={() => setMode("edit")}
          >
            <Edit3 size={13} /> Soạn thảo
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "split"}
            className={mode === "split" ? "is-active" : ""}
            onClick={() => setMode("split")}
          >
            <Columns2 size={13} /> Song song
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "preview"}
            className={mode === "preview" ? "is-active" : ""}
            onClick={() => setMode("preview")}
          >
            <Eye size={13} /> Xem trước
          </button>
        </div>
      </div>

      <div className="tz-wysiwyg-shell">
        <div className="tz-wysiwyg-toolbar" role="toolbar" aria-label="Thanh công cụ định dạng văn bản">
          <button type="button" title="In đậm" aria-label="In đậm" onClick={() => applyWrap("**", "**", "Chữ đậm")}>
            <Bold size={15} />
          </button>
          <button type="button" title="In nghiêng" aria-label="In nghiêng" onClick={() => applyWrap("*", "*", "Chữ nghiêng")}>
            <Italic size={15} />
          </button>
          <span className="tz-wysiwyg-sep" />
          <button type="button" title="Tiêu đề H2" aria-label="Tiêu đề H2" onClick={() => applyLinePrefix("## ", "Tiêu đề mục")}>
            <Heading2 size={15} />
          </button>
          <button type="button" title="Tiêu đề H3" aria-label="Tiêu đề H3" onClick={() => applyLinePrefix("### ", "Tiêu đề phụ")}>
            <Heading3 size={15} />
          </button>
          <span className="tz-wysiwyg-sep" />
          <button type="button" title="Danh sách gạch đầu dòng" aria-label="Danh sách gạch đầu dòng" onClick={() => applyLinePrefix("- ", "Ý chính")}>
            <List size={15} />
          </button>
          <button type="button" title="Danh sách đánh số" aria-label="Danh sách đánh số" onClick={() => applyLinePrefix("1. ", "Bước thực hiện")}>
            <ListOrdered size={15} />
          </button>
          <button type="button" title="Trích dẫn" aria-label="Trích dẫn" onClick={() => applyLinePrefix("> ", "Nội dung trích dẫn")}>
            <Quote size={15} />
          </button>
          <span className="tz-wysiwyg-sep" />
          <button type="button" title="Chèn liên kết" aria-label="Chèn liên kết" onClick={() => applyWrap("[", "](/products)", "Xem sản phẩm")}>
            <Link2 size={15} />
          </button>
          <button type="button" title="Đường phân cách" aria-label="Đường phân cách" onClick={() => applyLinePrefix("---\n", "")}>
            <Minus size={15} />
          </button>
        </div>

        <div className={`tz-wysiwyg-body is-${mode}`}>
          {mode !== "preview" && (
            <textarea
              ref={textareaRef}
              id={id}
              name={name}
              required={required}
              rows={rows}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="ta-input tz-wysiwyg-textarea"
              placeholder="Nhập nội dung bài viết. Dùng thanh công cụ phía trên để định dạng tiêu đề, in đậm, danh sách..."
            />
          )}
          {mode !== "edit" && (
            <div className="tz-wysiwyg-preview" aria-label="Xem trước bài viết">
              {value.trim() ? (
                <RichTextContent text={value} />
              ) : (
                <p className="muted">Chưa có nội dung để xem trước.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
