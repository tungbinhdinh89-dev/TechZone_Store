import { createContext, useContext, useEffect, useId, useRef, type ComponentProps } from "react"
import { ShopContext } from "../state/shop-context"
import { usePortal } from "../../admin/layout/portal-context"
import { InputField as TailInputField, TextareaField as TailTextareaField } from "../../admin/ui/AdminFields"
import {
  InputField as AstraInputField,
  TextareaField as AstraTextareaField,
} from "@figma/astraui"

const FormAction = createContext('')
const matchesAction=(issue:string|undefined,action:string)=>issue===action||(issue==='admin-upload'&&['admin-product-save','admin-content-save','admin-presentation-save'].includes(action))
export function Form({ validationAction='', children, ...props }: ComponentProps<'form'> & {validationAction?:string}) {
  const shop=useContext(ShopContext)
  const ref=useRef<HTMLFormElement>(null)
  const issue=matchesAction(shop?.validationIssue?.action,validationAction)?shop?.validationIssue:null
  useEffect(()=>{shop?.setValidationIssue(null)},[validationAction])
  useEffect(()=>{
    if(!issue)return
    const fields=Array.from(ref.current?.querySelectorAll<HTMLInputElement|HTMLTextAreaElement>('input,textarea,select')??[])
    const first=fields.find(field=>Object.prototype.hasOwnProperty.call(issue.errors,field.name))??fields.find(field=>!field.disabled)
    first?.focus()
  },[issue])
  return <FormAction.Provider value={validationAction}><form {...props} ref={ref}>
    {issue&&<div role="alert" className="form-error">{Object.entries(issue.errors).map(([key,message])=><p key={key}>{message}</p>)}</div>}
    {children}
  </form></FormAction.Provider>
}
function useFieldError(name?:string) {
  const action=useContext(FormAction),shop=useContext(ShopContext)
  return name&&matchesAction(shop?.validationIssue?.action,action)?shop?.validationIssue?.errors[name]:undefined
}

// Astra's visual labels are not associated with the native controls.
// Preserve its public API and provide an accessible name without changing the kit.
export function InputField(props: ComponentProps<typeof AstraInputField>) {
  const Control=usePortal()?TailInputField:AstraInputField
  const error=useFieldError(props.name),id=useId()
  const action=useContext(FormAction)
  return (
    <div>
    <Control
      {...props}
      placeholder={props.placeholder ?? ""}
      maxLength={action?undefined:props.maxLength}
      minLength={action?undefined:props.minLength}
      aria-label={props["aria-label"] ?? props.label ?? props.placeholder}
      aria-invalid={error?true:props['aria-invalid']}
      aria-describedby={error?id:props['aria-describedby']}
    />
    {error&&<p id={id} className="form-error">{error}</p>}
    </div>
  )
}
export function TextareaField(
  props: ComponentProps<typeof AstraTextareaField>,
) {
  const Control=usePortal()?TailTextareaField:AstraTextareaField
  const error=useFieldError(props.name),id=useId()
  const action=useContext(FormAction)
  return (
    <div>
    <Control
      {...props}
      placeholder={props.placeholder ?? ""}
      maxLength={action?undefined:props.maxLength}
      minLength={action?undefined:props.minLength}
      aria-label={props["aria-label"] ?? props.label ?? props.placeholder}
      aria-invalid={error?true:props['aria-invalid']}
      aria-describedby={error?id:props['aria-describedby']}
    />
    {error&&<p id={id} className="form-error">{error}</p>}
    </div>
  )
}
export default InputField
