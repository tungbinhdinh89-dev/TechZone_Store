import { Form } from "./fields"
import { validateAction } from "./validation"
import { useEffect, useRef, useState } from "react"
import { Button, SelectField } from "./tailadmin/controls"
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
  {title:"Banner tư vấn cấu hình",fields:[["build-banner-enabled","Hiển thị banner tư vấn",1],["build-banner-eyebrow","Chữ phụ banner tư vấn",100],["build-banner-title","Tiêu đề banner tư vấn",200],["build-banner-description","Mô tả banner tư vấn",1000],["build-banner-cta-label","Nhãn CTA banner tư vấn",100],["build-banner-cta-url","Đích CTA banner tư vấn",500]]},
  ...([1,2,3] as const).map(slot=>({title:`Giá trị doanh nghiệp ${slot}`,fields:[
    [`about-value-${slot}-enabled`,`Hiển thị giá trị ${slot}`,1],[`about-value-${slot}-title`,`Tiêu đề giá trị ${slot}`,200],[`about-value-${slot}-description`,`Mô tả giá trị ${slot}`,1000],
  ] as [string,string,number][]})),
  ...(['gpu','monitor'] as const).map(kind=>({title:kind==='gpu'?'Thẻ quảng bá GPU':'Thẻ quảng bá màn hình',fields:[
    [`promo-${kind}-enabled`,'Hiển thị thẻ',1],[`promo-${kind}-description`,'Chữ phụ',200],[`promo-${kind}-title`,'Tiêu đề thẻ (có thể xuống dòng)',200],
    [`promo-${kind}-image`,'Ảnh thẻ',255],[`promo-${kind}-image-alt`,'Mô tả ảnh (alt)',200],[`promo-${kind}-cta-label`,'Nhãn nút CTA',100],[`promo-${kind}-cta-url`,'Nơi đến CTA',500],
  ] as [string,string,number][]})),
] as const
const images = ['brand-logo','hero-image','about-image','promo-gpu-image','promo-monitor-image']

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
    <Form validationAction={"admin-presentation-save"} className="form-stack" onSubmit={event=>{event.preventDefault();if(busy||pending>0)return;setError("");void act(async()=>{
      try{
        validateAction('admin-presentation-save',values)
        const next={...values};for(const [key,file]of Object.entries(files))next[key]=await api.upload(file)
        await api.savePresentation(next);setValues(next);setFiles({});setPreviews({});urls.current.forEach(url=>URL.revokeObjectURL(url));urls.current.clear();setInputVersion(value=>value+1)
      }catch(failure){setError(failure instanceof Error?failure.message:"Không thể lưu cấu hình.");throw failure}
    },"Đã cập nhật nội dung public.")}}>
      {groups.map(group=><section className="surface form-stack" key={group.title}><h2>{group.title}</h2>{group.fields.map(([key,label,max])=>images.includes(key)?<div className="form-stack" key={key}>
        <strong>{label}</strong>{(previews[key]||values[key])&&<img className="cms-image-preview" src={previews[key]||values[key]} alt={`Xem trước ${label}`} />}
        <label htmlFor={`site-${key}`}>Tải {label.toLowerCase()} mới</label><input key={`${key}-${inputVersion}`} id={`site-${key}`} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={event=>void choose(key,event.target.files?.[0])} />
        <SelectField label={`Chọn ${label.toLowerCase()} từ thư viện (trang ${page})`} value="" disabled={busy} onChange={value=>{if(!value)return;selections.current[key]=(selections.current[key]??0)+1;field(key,value);setFiles(current=>{const next={...current};delete next[key];return next});setPreviews(current=>{const next={...current};delete next[key];return next})}} options={[{value:"",label:"Chọn ảnh…"},...media.items.filter(item=>item.image).map(item=>({value:item.image,label:item.title}))]} />
        <Button type="button" variant="subtle" disabled={busy} onClick={()=>{selections.current[key]=(selections.current[key]??0)+1;field(key,"");setFiles(current=>{const next={...current};delete next[key];return next});setPreviews(current=>{const next={...current};delete next[key];return next})}}>Gỡ ảnh khỏi vị trí này</Button>
      </div>:key.endsWith('-enabled')?<SelectField key={key} label={label} disabled={busy} value={values[key]??'0'} onChange={value=>field(key,value)} options={[{value:'1',label:'Hiện'},{value:'0',label:'Ẩn'}]} />:key.includes('intro')||key.includes('description')||(key.startsWith('promo-')&&key.endsWith('-title'))||key==='setting-address'?<TextareaField name={key} key={key} label={label} maxLength={max} disabled={busy} value={values[key]??""} onChange={value=>field(key,value)} />:<InputField name={key} key={key} label={label} type={key==='setting-email'?'email':'text'} maxLength={max} disabled={busy} value={values[key]??""} onChange={value=>field(key,value)} description={key.endsWith('-cta-url')?"Đường dẫn nội bộ: /products, /contact, /about, /news…":""} />)}</section>)}
      <p className="muted">Logo, banner chính, ảnh giới thiệu, hai thẻ GPU/màn hình, banner tư vấn và ba giá trị doanh nghiệp được dùng trực tiếp trên trang public. Ảnh mới chỉ upload khi bấm Lưu. Hủy giữ nguyên nội dung đã lưu. Để trống ảnh để gỡ ảnh; để trống nhãn hoặc nơi đến CTA để ẩn nút. Nhãn hệ thống và các nội dung khác như Benefits, newsletter/footer chưa nằm trong form này.</p>
      <RemotePager pagination={media.pagination} onPage={setPage} loading={media.loading} error={media.error} onRetry={media.retry} />
      {error&&<p role="alert">{error}</p>}
      <div className="form-actions"><Button type="button" variant="neutral" disabled={busy} onClick={reset}>Hủy thay đổi</Button><Button type="submit" disabled={busy || pending>0}>{busy?"Đang lưu…":pending>0?"Đang kiểm tra ảnh…":"Lưu nội dung public"}</Button></div>
    </Form>
  </>
}
