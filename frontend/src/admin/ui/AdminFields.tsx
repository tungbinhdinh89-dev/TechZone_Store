// Adapted from TailAdmin Free components/form/input/{InputField,TextArea}.tsx.
// Native constraints, associated labels and the existing onChange contract retained.
import { useId, type ComponentProps } from "react"
import type * as Astra from "@figma/astraui"

export function InputField({
  label,
  description,
  prefix,
  suffix,
  onChange,
  className,
  ...props
}: ComponentProps<typeof Astra.InputField>) {
  const generated = useId(),
    id = props.id ?? generated
  return (
    <div className={`ta-field ${className ?? ""}`}>
      {label && (
        <label htmlFor={id}>
          {label}
          {props.required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      <div className="ta-input-wrap">
        {prefix && <span className="ta-input-icon">{prefix}</span>}
        <input
          {...props}
          id={id}
          onChange={(event) => onChange?.(event.target.value)}
          className={`ta-input ${prefix ? "ta-input-with-icon" : ""}`}
        />
        {suffix}
      </div>
      {description && <p className="muted">{description}</p>}
    </div>
  )
}
export function TextareaField({
  label,
  description,
  onChange,
  className,
  ...props
}: ComponentProps<typeof Astra.TextareaField>) {
  const generated = useId(),
    id = props.id ?? generated
  return (
    <div className={`ta-field ${className ?? ""}`}>
      {label && (
        <label htmlFor={id}>
          {label}
          {props.required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      <textarea
        {...props}
        id={id}
        onChange={(event) => onChange?.(event.target.value)}
        className="ta-input"
      />
      {description && <p className="muted">{description}</p>}
    </div>
  )
}
export default InputField
