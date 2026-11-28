import { useEffect, useRef, useState } from "react"
import { Button, SelectField } from "@figma/astraui"
import { InputField, TextareaField } from "./fields"
import { useShop } from "./shop-context"
import { api } from "./service"
import { useRemoteList } from "./useRemoteData"
import type { Content } from "./data"
import RemotePager from "./RemotePager"
import { Title } from "./ui"

const groups = [
  {title:"Thương hiệu và liên hệ",fields:[["brand-name","Tên thương hiệu",100],["brand-logo","Logo",255],["setting-phone","Hotline",30],["setting-email","Email liên hệ",254],["setting-address","Địa chỉ công ty",2000],["setting-hours","Giờ làm việc",200]]},
  {title:"Trang chủ và banner chính",fields:[["home-intro","Giới thiệu trang chủ",500],["hero-eyebrow","Nhãn banner",100],["hero-title","Tiêu đề banner",200],["hero-description","Mô tả banner",1000],["hero-image","Ảnh banner",255],["hero-cta-label","Nhãn nút CTA",100],["hero-cta-url","Nơi đến CTA",500]]},
  {title:"Trang giới thiệu",fields:[["about-title","Tiêu đề giới thiệu",200],["about-intro","Mô tả giới thiệu",1000],["about-image","Ảnh giới thiệu",255]]},
] as const
const images = ['brand-logo','hero-image','about-image']
const cta = /^\/(?:products(?:\?[a-zA-Z0-9_=%&+.-]+)?|product\/[1-9][0-9]*|about|services|pricing|contact|faq|news(?:\/[1-9][0-9]*)?)$/

export default function SitePresentationForm() {
  const {db,act,busy}=useShop()
  const [values,setValues]=useState<Record<string,string>>({...db.presentation})
  const [files,setFiles]=useState<Record<string,File>>({})
  const [previews,setPreviews]=useState<Record<string,string>>({})
  const [error,setError]=useState("")
  const [page,setPage]=useState(1)
  const [pending,setPending]=useState(0)
  const [inputVersion,setInputVersion]=useState(0)
  const serial=useRef(0)
  const urls=useRef(new Set<string>())
  const selections=useRef<Record<string,number>>({})
  const media=useRemoteList<Content>("media",{admin:1,page,perPage:12})
  useEffect(()=>()=>{urls.current.forEach(url=>URL.revokeObjectURL(url)); selections.current={}},[])
  function field(key:string,value:string) {setValues(current=>({...current,[key]:value}))}
  function reset(){selections.current={};serial.current+=1;urls.current.forEach(url=>URL.revokeObjectURL(url));urls.current.clear();setValues({...db.presentation});setFiles({});setPreviews({});setError("");setInputVersion(value=>value+1)}
  async function choose(key:string,file?:File){
    const version=++serial.current;selections.current[key]=version
    if(!file)return
    setError("")
    setFiles(current=>{const next={...current};delete next[key];return next})
    setPreviews(current=>{const next={...current};delete next[key];return next})
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size<1||file.size>5*1024*1024){setError("Chỉ nhận JPG/PNG/WebP tối đa 5 MB.");return}
    const url=URL.createObjectURL(file);urls.current.add(url)
    setPending(value=>value+1)
    try{
      const image=new Image();await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=reject;image.src=url})
      if(image.naturalWidth*image.naturalHeight>40000000)throw new Error("Ảnh vượt giới hạn 40 triệu pixel.")
      if(selections.current[key]!==version)return
      setFiles(current=>({...current,[key]:file}));setPreviews(current=>({...current,[key]:url}))
    }catch(failure){if(selections.current[key]===version)setError(failure instanceof Error?failure.message:"Ảnh không giải mã được.")}
    finally{setPending(value=>value-1)}
  }
  return <>
    <Title sub="Các trường bên dưới được dùng trực tiếp trên trang public. Nội dung chi tiết About tiếp tục sửa tại mục Giới thiệu.">Giao diện public</Title>
    <form className="form-stack" onSubmit={event=>{event.preventDefault();if(busy||pending>0)return;setError("");void act(async()=>{
      try{
        for(const group of groups)for(const [key,,max] of group.fields){const value=(values[key]??"").trim();if([...value].length>max||/[<>]/.test(value))throw new Error(`Nội dung ${key} không hợp lệ hoặc quá dài.`)}
        if(values['hero-cta-url']&&!cta.test(values['hero-cta-url']))throw new Error("CTA phải là đường dẫn nội bộ hợp lệ, ví dụ /products hoặc /contact.")
        if(values['setting-email']&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values['setting-email']))throw new Error("Email liên hệ không hợp lệ.")
        if(values['setting-phone']&&!/^\+?[0-9][0-9 ()-]{5,29}$/.test(values['setting-phone']))throw new Error("Hotline không hợp lệ.")
        const next={...values};for(const [key,file]of Object.entries(files))next[key]=await api.upload(file)
        await api.savePresentation(next);setValues(next);setFiles({});setPreviews({});urls.current.forEach(url=>URL.revokeObjectURL(url));urls.current.clear();setInputVersion(value=>value+1)
      }catch(failure){setError(failure instanceof Error?failure.message:"Không thể lưu cấu hình.");throw failure}
    },"Đã cập nhật nội dung public.")}}>
      {groups.map(group=><section className="surface form-stack" key={group.title}><h3>{group.title}</h3>{group.fields.map(([key,label,max])=>images.includes(key)?<div className="form-stack" key={key}>
        <strong>{label}</strong>{(previews[key]||values[key])&&<img className="cms-image-preview" src={previews[key]||values[key]} alt={`Xem trước ${label}`} />}
        <label htmlFor={`site-${key}`}>Tải {label.toLowerCase()} mới</label><input key={`${key}-${inputVersion}`} id={`site-${key}`} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={event=>void choose(key,event.target.files?.[0])} />
        <SelectField label={`Chọn ${label.toLowerCase()} từ thư viện (trang ${page})`} value="" disabled={busy} onChange={value=>{if(!value)return;selections.current[key]=(selections.current[key]??0)+1;field(key,value);setFiles(current=>{const next={...current};delete next[key];return next});setPreviews(current=>{const next={...current};delete next[key];return next})}} options={[{value:"",label:"Chọn ảnh…"},...media.items.filter(item=>item.image).map(item=>({value:item.image,label:item.title}))]} />
        <Button type="button" variant="subtle" disabled={busy} onClick={()=>{selections.current[key]=(selections.current[key]??0)+1;field(key,"");setFiles(current=>{const next={...current};delete next[key];return next});setPreviews(current=>{const next={...current};delete next[key];return next})}}>Gỡ ảnh khỏi vị trí này</Button>
      </div>:key.includes('intro')||key.includes('description')||key==='setting-address'?<TextareaField key={key} label={label} maxLength={max} disabled={busy} value={values[key]??""} onChange={value=>field(key,value)} />:<InputField key={key} label={label} type={key==='setting-email'?'email':'text'} maxLength={max} disabled={busy} value={values[key]??""} onChange={value=>field(key,value)} description={key==='hero-cta-url'?"Đường dẫn nội bộ: /products, /contact, /about, /news…":""} />)}</section>)}
      <p className="muted">Ảnh mới chỉ upload khi bấm Lưu. Hủy không thay đổi cấu hình. Dòng trang trí, badge hãng và các thẻ quảng bá phụ không thuộc banner chính.</p>
      <RemotePager pagination={media.pagination} onPage={setPage} loading={media.loading} error={media.error} />
      {error&&<p role="alert">{error}</p>}
      <div className="form-actions"><Button type="button" variant="neutral" disabled={busy} onClick={reset}>Hủy thay đổi</Button><Button type="submit" disabled={busy || pending>0}>{busy?"Đang lưu…":pending>0?"Đang kiểm tra ảnh…":"Lưu nội dung public"}</Button></div>
    </form>
  </>
}
