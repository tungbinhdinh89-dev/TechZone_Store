export class ValidationError extends Error {
  constructor(public action: string, public errors: Record<string,string>, message = "Vui lòng kiểm tra dữ liệu đã nhập.", public code = "") { super(message) }
}
export function validateAction(action: string, data: unknown): void {
  const d = data as Record<string,any>
  const errors: Record<string,string> = {}
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw new ValidationError(action,{_form:'Dữ liệu phải là object.'})
  const bytes=(value:string)=>new TextEncoder().encode(value).length
  const text=(key:string,min=0,max=200,source=d,maxBytes=65535)=>{
    const value=source[key]===undefined?'':source[key]
    if(typeof value!=='string'||[...value.trim()].length<min||[...value.trim()].length>max||bytes(value.trim())>maxBytes)errors[key]=`Cần ${min}–${max} ký tự, tối đa ${maxBytes} byte.`
  }
  const id=(key='id',source=d)=>{if(!['string','number'].includes(typeof source[key])||!/^[1-9][0-9]{0,17}$/.test(String(source[key])))errors[key]='Mã dữ liệu không hợp lệ.'}
  const integer=(key:string,min:number,max:number,source=d)=>{const v=source[key];if(!['string','number'].includes(typeof v)||! /^-?(?:0|[1-9][0-9]*)$/.test(String(v))||!Number.isSafeInteger(Number(v))||Number(v)<min||Number(v)>max)errors[key]=`Cần số nguyên từ ${min} đến ${max}.`}
  const money=(key:string,source=d)=>{if(!['number','string'].includes(typeof source[key])||!/^\d{1,13}(?:\.\d{1,2})?$/.test(String(source[key])))errors[key]='Cần số tiền không âm, tối đa 13 chữ số và 2 số thập phân.'}
  const email=(key='email',source=d)=>{text(key,3,254,source);const v=source[key];if(typeof v!=='string'||!/^[^\s@]+@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(v.trim())||v.trim().split('@')[0].length>64||v.trim().split('@')[0].includes('..')||v.trim().startsWith('.')||v.trim().split('@')[0].endsWith('.'))errors[key]='Email không hợp lệ.'}
  const phone=(required=false)=>{text('phone',required?10:0,30);if(typeof d.phone==='string'&&d.phone.trim()&&!/^(0|\+84)[0-9]{9,10}$/.test(d.phone.replace(/\s+/g,'')))errors.phone='Số điện thoại không hợp lệ.'}
  const choice=(key:string,allowed:string[],source=d)=>{if(!allowed.includes(source[key]))errors[key]='Giá trị lựa chọn không hợp lệ.'}
  const image=(key:string,source=d)=>{const v=source[key]??'';if(typeof v!=='string'||v.length>255||(v!==''&&(!/^\/(assets|uploads)\/[a-zA-Z0-9_./-]+\.(jpe?g|png|webp|svg)$/i.test(v)||v.includes('..')||(/^\/uploads\//.test(v)&&/\.svg$/i.test(v)))))errors[key]='Chọn ảnh nội bộ hợp lệ.'}
  const password=()=>{if(typeof d.password!=='string'||bytes(d.password)<8||bytes(d.password)>72||d.password.includes('\0'))errors.password='Mật khẩu cần 8–72 byte, không chứa ký tự NUL.';if(d.passwordConfirmation!==d.password)errors.passwordConfirmation='Xác nhận mật khẩu không trùng khớp.'}
  switch(action){
    case 'admin-presentation-save':{
      const limits:Record<string,number>={'brand-name':100,'brand-logo':255,'setting-phone':30,'setting-email':254,'setting-address':2000,'setting-hours':200,'home-intro':500,'hero-eyebrow':100,'hero-title':200,'hero-description':1000,'hero-image':255,'hero-cta-label':100,'hero-cta-url':500,'about-title':200,'about-intro':1000,'about-image':255}
      for(const kind of ['gpu','monitor'])for(const [field,max]of Object.entries({enabled:1,title:200,description:200,image:255,'image-alt':200,'cta-label':100,'cta-url':500}))limits[`promo-${kind}-${field}`]=max
      for(const [field,max]of Object.entries({enabled:1,eyebrow:100,title:200,description:1000,'cta-label':100,'cta-url':500}))limits[`build-banner-${field}`]=max
      for(const slot of [1,2,3])for(const [field,max]of Object.entries({enabled:1,title:200,description:1000}))limits[`about-value-${slot}-${field}`]=max
      for(const key of Object.keys(d)){
        if(!(key in limits)){errors[key]='Trường cấu hình không hợp lệ.';continue}
        text(key,0,limits[key]);if(typeof d[key]==='string'&&/[<>]/.test(d[key]))errors[key]='Chỉ nhập văn bản, không nhập HTML.'
        if(['brand-logo','hero-image','about-image','promo-gpu-image','promo-monitor-image'].includes(key))image(key)
        if(key.endsWith('-enabled'))choice(key,['0','1'])
        if(key.endsWith('-cta-url')&&d[key]&&!/^\/(?:products(?:\?[a-zA-Z0-9_=%&+.-]+)?|product\/[1-9][0-9]*|about|services|pricing|contact|faq|news(?:\/[1-9][0-9]*)?)$/.test(d[key]))errors[key]='Chọn đường dẫn nội bộ được hỗ trợ.'
      }
      if(!Object.keys(d).length)errors._form='Chưa có cấu hình cần lưu.'
      if(d['setting-email'])email('setting-email')
      if(d['setting-phone']&&!/^\+?[0-9][0-9 ()-]{5,29}$/.test(d['setting-phone']))errors['setting-phone']='Hotline không hợp lệ.'
      if(d['hero-cta-url']&&!/^\/(?:products(?:\?[a-zA-Z0-9_=%&+.-]+)?|product\/[1-9][0-9]*|about|services|pricing|contact|faq|news(?:\/[1-9][0-9]*)?)$/.test(d['hero-cta-url']))errors['hero-cta-url']='Chọn đường dẫn nội bộ được hỗ trợ.'
      break
    }
    case 'login':email();if(typeof d.password!=='string'||bytes(d.password)<1||bytes(d.password)>72)errors.password='Nhập mật khẩu tối đa 72 byte.';break
    case 'register':text('name',2,150);email();password();break
    case 'password-change':if(typeof d.currentPassword!=='string'||bytes(d.currentPassword)<1||bytes(d.currentPassword)>72)errors.currentPassword='Nhập mật khẩu hiện tại tối đa 72 byte.';password();break
    case 'admin-password-reset':id();password();break
    case 'profile':text('name',2,150);phone();text('address',0,2000);break
    case 'admin-user-save':id();text('name',2,150);email();phone();text('address',0,2000);break
    case 'contact':text('name',2,150);email();text('body',10,20000);break
    case 'newsletter':email();break
    case 'comment':id('articleId');text('body',1,10000);break
    case 'product-review':id('productId');integer('rating',1,5);text('body',1,10000);break
    case 'checkout-buy-now':case 'checkout':
      if(d.idempotencyKey!==undefined&&(typeof d.idempotencyKey!=='string'||!/^[a-zA-Z0-9_-]{32,80}$/.test(d.idempotencyKey)))errors.idempotencyKey='Mã xác nhận đặt hàng không hợp lệ.'
      if(action==='checkout-buy-now'){id('productId');integer('quantity',1,10000)}
      text('name',2,150);phone(true);text('address',10,2000);text('note',0,2000);text('coupon',0,40);if(d.expectedTotal!==undefined)money('expectedTotal');break
    case 'cart-add':id('productId');integer('quantity',1,10000);break
    case 'cart-quantity':id('productId');integer('quantity',0,10000);break
    case 'favorite':id('productId');break
    case 'admin-cart-status':id();integer('version',0,Number.MAX_SAFE_INTEGER);choice('status',['unprocessed','processing','processed']);break
    case 'admin-order-status':id();choice('status',['pending','confirmed','shipping','completed','cancelled']);break
    case 'admin-shipping':money('fee');money('freeFrom');break
    case 'admin-product-save':
      if(d.id!==undefined&&d.id!=='')id();text('name',2,200);text('brand',1,100);text('category',1,180);money('price');money('oldPrice');integer('stock',0,100000000);text('description',0,20000)
      if(typeof d.featured!=='boolean')errors.featured='Trạng thái nổi bật phải là boolean.'
      if(!Array.isArray(d.specs)||d.specs.length>50||d.specs.some((v:unknown)=>typeof v!=='string'||[...v].length>300)||bytes(d.specs.join('\n'))>65535)errors.specs='Tối đa 50 thông số, mỗi dòng 300 ký tự.'
      if(d.status!==undefined)choice('status',['active','hidden','discontinued']);if(d.sku!==undefined)text('sku',1,80);if(d.slug!==undefined){text('slug',1,220);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.slug))errors.slug='Slug chỉ gồm chữ thường, số và dấu gạch ngang.'}
      image('image');if(d.images!==undefined){if(!Array.isArray(d.images)||d.images.length>12)errors.images='Tối đa 12 ảnh.';else{d.images.forEach((v:unknown)=>image('image',{image:v}));if(d.image&&!d.images.includes(d.image))errors.image='Ảnh chính phải nằm trong gallery.'}}break
    case 'admin-category-save':if(d.id!==undefined&&d.id!=='')id();text('name',2,150);text('slug',1,180);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.slug))errors.slug='Slug không hợp lệ.';text('short_name',0,100);text('detail',0,255);integer('sort_order',0,100000);choice('status',['active','hidden']);break
    case 'admin-content-save':{
      const r=d.record
      if(!r||typeof r!=='object'||Array.isArray(r)){errors._form='Record không hợp lệ.';break}
      const group=d.group
      if(!['articles','comments','contacts','faqs','company','services','pricing','settings','media'].includes(group)){errors.group='Nhóm nội dung không hợp lệ.';break}
      if(r.id!==undefined&&r.id!==''&&group!=='settings')id('id',r)
      text('title',1,group==='contacts'?150:group==='faqs'?255:group==='settings'?150:200,r)
      text('body',1,group==='articles'?100000:group==='comments'?10000:group==='contacts'?20000:50000,r,group==='articles'?400000:group==='company'?200000:65535)
      text('extra',0,group==='articles'?150:group==='services'?150:2000,r)
      choice('status',group==='contacts'?['new','read','resolved']:['articles','comments','company'].includes(group)?['published','pending','hidden']:['published','hidden'],r)
      image('image',r)
      if(group==='contacts')email('extra',r)
      if(group==='pricing')money('extra',r)
      if(group==='media'&&!r.image)errors.image='Chọn ảnh đã tải lên.'
      if(group==='settings'&&['shipping_fee','shipping_free_from'].includes(r.id))money('body',r)
      if(group==='articles')for(const[key,max]of[['summary',3000],['keywords',255],['seoTitle',200],['metaDescription',320]] as const)if(r[key]!==undefined)text(key,0,max,r)
      break
    }
    case 'admin-coupon-save':{
      if(d.id!==undefined&&d.id!=='')id()
      const code=String(d.code??'').trim().toUpperCase()
      if(!/^[A-Z0-9_-]{3,40}$/.test(code))errors.code='Mã giảm giá chỉ gồm chữ in hoa, số, - hoặc _ (3–40 ký tự).'
      integer('basisPoints',1,10000);money('maxDiscount')
      break
    }
    case 'admin-user-delete':case 'admin-user-toggle':case 'admin-product-delete':case 'admin-category-delete':case 'admin-coupon-delete':id();break
    case 'admin-content-delete':choice('group',['articles','comments','contacts','faqs','company','services','pricing','settings','media']);text('id',1,100);break
  }
  if(Object.keys(errors).length)throw new ValidationError(action,errors)
}
