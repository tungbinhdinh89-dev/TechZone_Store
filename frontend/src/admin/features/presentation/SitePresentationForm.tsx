import { Form } from "../../../shared/components/FormFields"
import { validateAction, ValidationError } from "../../../shared/api/validation"
import { useEffect, useRef, useState } from "react"
import { Button, SelectField, Modal, IconButton } from "../../ui/AdminControls"
import { InputField, TextareaField } from "../../../shared/components/FormFields"
import { useShop } from "../../../shared/state/shop-context"
import { api } from "../../../shared/api/service"
import { useRemoteList } from "../../../shared/state/useRemoteData"
import type { Content } from "../../../shared/types/store"
import RemotePager from "../../../shared/components/RemotePager"
import usePortalFilter from "../../hooks/usePortalFilter"
import { Title } from "../../../shared/components/ui"
import { ImagePlus, Images, Trash2, Save, RotateCcw, ExternalLink, Check } from "lucide-react"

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
const tabs = [
  { id: "brand", label: "Thương hiệu & liên hệ", indices: [0] },
  { id: "home", label: "Trang chủ & banner", indices: [1, 3] },
  { id: "promos", label: "Thẻ quảng bá", indices: [7, 8] },
  { id: "about", label: "Giới thiệu & giá trị", indices: [2, 4, 5, 6] },
]
const images = ['brand-logo','hero-image','about-image','promo-gpu-image','promo-monitor-image']

export default function SitePresentationForm() {
  const {db,act,busy}=useShop()
  const [activeTab,setActiveTab]=useState("brand")
  const [mediaTarget,setMediaTarget]=useState<string | null>(null)
  const [values,setValues]=useState<Record<string,string>>({...db.presentation})
  const [files,setFiles]=useState<Record<string,File>>({})
  const [previews,setPreviews]=useState<Record<string,string>>({})
  const [error,setError]=useState("")
  const [page,setPage]=usePortalFilter("mediaPage",1)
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
  function selectImage(key: string, path: string) {
    selections.current[key]=++serial.current
    field(key,path)
    setFiles(current=>{const next={...current};delete next[key];return next})
    setPreviews(current=>{const next={...current};delete next[key];return next})
    setInputVersion(value=>value+1)
  }
  const dirty = Object.keys({...db.presentation,...values,...files}).filter(key => files[key] || (values[key] ?? "") !== (db.presentation?.[key] ?? "")).length
  function renderField([key,label,max]: readonly [string,string,number]) {
    if (images.includes(key)) return <div className="presentation-image-field" key={key}>
      <strong>{label}</strong>
      <div className="presentation-image-editor">
        <div className="presentation-image-preview">{previews[key]||values[key] ? <img src={previews[key]||values[key]} alt={`Xem trước ${label}`} /> : <ImagePlus size={30} aria-hidden="true" />}</div>
        <div className="presentation-image-actions">
          <label className="presentation-upload" htmlFor={`site-${key}`}><ImagePlus size={16} /> Tải ảnh mới</label>
          <input className="presentation-file" key={`${key}-${inputVersion}`} id={`site-${key}`} aria-label={`Tải ${label.toLowerCase()} mới`} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={event=>void choose(key,event.target.files?.[0])} />
          <Button type="button" size="small" variant="neutral" disabled={busy} iconStart={<Images size={16} />} onClick={()=>setMediaTarget(key)}>Chọn từ thư viện</Button>
          <IconButton type="button" variant="subtle" className="ta-action-danger" title="Gỡ ảnh" aria-label={`Gỡ ${label.toLowerCase()}`} disabled={busy || (!values[key]&&!previews[key])} icon={<Trash2 size={17} />} onClick={()=>selectImage(key,"")} />
          <span className="fine">JPG, PNG, WebP · Tối đa 5 MB{files[key] ? " · Ảnh mới chưa lưu" : ""}</span>
        </div>
      </div>
    </div>
    if (key.endsWith('-enabled')) return <SelectField key={key} label={label} disabled={busy} value={values[key]??'0'} onChange={value=>field(key,value)} options={[{value:'1',label:'Hiển thị'},{value:'0',label:'Ẩn'}]} />
    const multiline=key.includes('intro')||key.includes('description')||(key.startsWith('promo-')&&key.endsWith('-title'))||key==='setting-address'
    return <div className={multiline ? "presentation-wide" : ""} key={key}>{multiline ? <TextareaField rows={3} name={key} label={label} maxLength={max} disabled={busy} value={values[key]??""} onChange={value=>field(key,value)} /> : <InputField name={key} label={label} type={key==='setting-email'?'email':'text'} maxLength={max} disabled={busy} value={values[key]??""} onChange={value=>field(key,value)} description={key.endsWith('-cta-url')?"Đường dẫn trong website, ví dụ /products hoặc /contact":""} />}</div>
  }
  return <>
    <Title sub="Chọn nhóm nội dung, chỉnh sửa và lưu để cập nhật website." action={<a className="presentation-public-link" href="/" target="_blank" rel="noreferrer">Xem website <ExternalLink size={16} /></a>}>Trang chủ, logo & banner</Title>
    <Form validationAction="admin-presentation-save" className="presentation-form" onSubmit={event=>{
      event.preventDefault();if(busy||pending>0)return;setError("")
      void act(async()=>{
        try{
          validateAction('admin-presentation-save',values)
          const next={...values};for(const [key,file]of Object.entries(files))next[key]=await api.upload(file)
          await api.savePresentation(next);setValues(next);setFiles({});setPreviews({});urls.current.forEach(url=>URL.revokeObjectURL(url));urls.current.clear();setInputVersion(value=>value+1)
        }catch(failure){
          if(failure instanceof ValidationError){
            const invalid=Object.keys(failure.errors)[0]
            const groupIndex=groups.findIndex(group=>group.fields.some(([key])=>key===invalid))
            const tab=tabs.find(tab=>tab.indices.includes(groupIndex))
            if(tab)setActiveTab(tab.id)
          }
          setError(failure instanceof Error?failure.message:"Không thể lưu cấu hình.");throw failure
        }
      },"Đã cập nhật nội dung website.")
    }}>
      <div className="presentation-tabs" role="tablist" aria-label="Nhóm cấu hình giao diện">{tabs.map(tab=><button type="button" role="tab" id={`presentation-tab-${tab.id}`} aria-controls={`presentation-panel-${tab.id}`} aria-selected={activeTab===tab.id} key={tab.id} onClick={()=>setActiveTab(tab.id)} onKeyDown={event=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return
        event.preventDefault()
        const index=tabs.indexOf(tab),next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length
        setActiveTab(tabs[next].id);document.getElementById(`presentation-tab-${tabs[next].id}`)?.focus()
      }} tabIndex={activeTab===tab.id?0:-1}>{tab.label}</button>)}</div>
      {tabs.map(tab=><div className="presentation-panel" role="tabpanel" id={`presentation-panel-${tab.id}`} aria-labelledby={`presentation-tab-${tab.id}`} hidden={activeTab!==tab.id} key={tab.id}>
        {tab.indices.map(index=><section className="surface presentation-group" key={groups[index].title}><div className="presentation-group-heading"><h2>{groups[index].title}</h2><span className="fine">{groups[index].fields.length} mục</span></div><div className="presentation-fields">{groups[index].fields.map(renderField)}</div></section>)}
      </div>)}
      {error&&<p className="form-error" role="alert">{error}</p>}
      <div className="presentation-savebar"><div><strong>{dirty ? `${dirty} mục chưa lưu` : "Nội dung đã đồng bộ"}</strong><p>Thay đổi ở các nhóm được lưu cùng nhau.</p></div><div className="form-actions"><Button type="button" variant="neutral" disabled={busy||pending>0||!dirty} iconStart={<RotateCcw size={16} />} onClick={reset}>Hủy thay đổi</Button><Button type="submit" disabled={busy||pending>0||!dirty} iconStart={<Save size={17} />}>{busy?"Đang lưu…":pending>0?"Đang kiểm tra ảnh…":"Lưu thay đổi"}</Button></div></div>
    </Form>
    <Modal isOpen={!!mediaTarget} onClose={()=>setMediaTarget(null)} title="Chọn ảnh từ thư viện">
      <p className="muted">Chọn ảnh để sử dụng. Ảnh chỉ được cập nhật trên website sau khi lưu.</p>
      <div className="presentation-media-grid">{media.items.filter(item=>item.image).map(item=><button type="button" key={item.id} className={mediaTarget&&values[mediaTarget]===item.image?'selected':''} onClick={()=>{if(mediaTarget)selectImage(mediaTarget,item.image);setMediaTarget(null)}}><img src={item.image} alt={item.title} /><span>{item.title}</span>{mediaTarget&&values[mediaTarget]===item.image&&<Check size={18} />}</button>)}</div>
      {!media.loading&&!media.error&&!media.items.length&&<p>Thư viện chưa có ảnh. Bạn có thể tải ảnh mới tại vị trí cần chỉnh.</p>}
      <RemotePager queryKey="mediaPage" pagination={media.pagination} onPage={setPage} loading={media.loading} error={media.error} onRetry={media.retry} />
    </Modal>
  </>
}
