import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
const ts=createRequire(new URL('../package.json',import.meta.url))('typescript')
const source=ts.transpileModule(await readFile(new URL('../src/shared/api/validation.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {validateAction,ValidationError}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
const password={password:'Valid-password-72',passwordConfirmation:'Valid-password-72'}
const person={name:'Nguyễn An',email:'an@example.com',phone:'0901234567',address:'123 Nguyễn Trãi'}
const content={id:'',title:'Nội dung',body:'Nội dung hợp lệ',extra:'',image:'',status:'published'}
const cases=[
 ['login',{email:person.email,password:password.password},{email:'bad'}],
 ['register',{...person,...password},{passwordConfirmation:'wrong'}],
 ['password-change',{currentPassword:'old-password',...password},{password:'a\0bbbbbb'}],
 ['admin-password-reset',{id:'1',...password},{id:true}],
 ['profile',person,{phone:'abc'}],['admin-user-save',{id:'1',...person},{address:[]}],
 ['contact',{...person,body:'Xin tư vấn sản phẩm'},{body:'a'}],['newsletter',{email:person.email},{email:'bad'}],
 ['comment',{articleId:'1',body:'Cảm ơn'},{body:[]}],
 ['checkout',{...person,note:'',coupon:'',expectedTotal:'100.00'},{phone:'123'}],
 ['cart-add',{productId:'1',quantity:1},{quantity:true}],['cart-quantity',{productId:'1',quantity:0},{quantity:-1}],
 ['favorite',{productId:'1'},{productId:[]}],
 ['admin-cart-status',{id:'1',version:0,status:'processing'},{status:'bad'}],
 ['admin-order-status',{id:'1',status:'confirmed'},{status:'bad'}],
 ['admin-shipping',{fee:'100.00',freeFrom:'0'},{fee:'1e3'}],
 ['admin-presentation-save',{'brand-name':'TechZone','hero-cta-url':'/products'},{'hero-cta-url':'https://evil.invalid'}],
 ['admin-category-save',{id:'',name:'Máy tính',slug:'may-tinh',short_name:'PC',detail:'',sort_order:0,status:'active'},{sort_order:1.2}],
 ['admin-product-save',{name:'Máy tính',brand:'Tech',category:'pc',price:100,oldPrice:0,stock:2,description:'',featured:false,specs:[],image:''},{featured:'false'}],
 ...['articles','comments','contacts','faqs','company','services','pricing','settings','media'].map(group=>['admin-content-save',{group,record:{...content,id:['contacts','comments'].includes(group)?'1':'',status:group==='contacts'?'new':'published',extra:group==='contacts'?person.email:group==='pricing'?'100':'',image:group==='media'?'/uploads/site/test.png':''}},{record:{...content,status:'bogus'}}]),
 ...['admin-user-delete','admin-user-toggle','admin-product-delete','admin-category-delete'].map(action=>[action,{id:'1'},{id:false}]),
 ['admin-content-delete',{group:'articles',id:'1'},{group:'users'}],
]
test('Every mutation form accepts a valid payload and rejects an invalid field before transport',()=>{
 for(const[action,valid,invalid]of cases){try{validateAction(action,valid)}catch(e){assert.fail(action+' '+JSON.stringify(valid)+' '+JSON.stringify(e.errors))};assert.throws(()=>validateAction(action,{...valid,...invalid}),ValidationError,action)}
})
test('Unicode byte boundaries, integer coercion and decimal limits stay explicit',()=>{
 for(const quantity of [true,[],{},1.2,'1e3','01',10001])assert.throws(()=>validateAction('cart-add',{productId:'1',quantity}),ValidationError)
 for(const fee of [NaN,Infinity,true,'-1','1.001','10000000000000'])assert.throws(()=>validateAction('admin-shipping',{fee,freeFrom:0}),ValidationError)
 const unicode='😀'.repeat(19)
 assert.throws(()=>validateAction('register',{...person,password:unicode,passwordConfirmation:unicode}),ValidationError)
 assert.throws(()=>validateAction('admin-content-save',{group:'services',record:{...content,body:'😀'.repeat(16384)}}),ValidationError)
 assert.doesNotThrow(()=>validateAction('admin-content-save',{group:'articles',record:{...content,body:'😀'.repeat(20000)}}))
})

test('Promotion fields validate independently, including visibility, image/alt and internal CTA',()=>{
 for(const kind of ['gpu','monitor']){
   const prefix=`promo-${kind}-`
   const valid={[prefix+'enabled']:'1',[prefix+'title']:'Tiêu đề\nDòng thứ hai',[prefix+'description']:'Ưu đãi',[prefix+'image']:'/uploads/site/test.png',[prefix+'image-alt']:'Ảnh GPU',[prefix+'cta-label']:'Xem ngay',[prefix+'cta-url']:'/products?category=gpu'}
   assert.doesNotThrow(()=>validateAction('admin-presentation-save',valid))
   for(const invalid of [{[prefix+'enabled']:true},{[prefix+'enabled']:'2'},{[prefix+'title']:'x'.repeat(201)},{[prefix+'image-alt']:'<script>bad</script>'},{[prefix+'cta-url']:'javascript:alert(1)'},{[prefix+'cta-url']:'//evil.invalid'},{[prefix+'image']:'/uploads/../secret.png'}])assert.throws(()=>validateAction('admin-presentation-save',{...valid,...invalid}),ValidationError)
   assert.doesNotThrow(()=>validateAction('admin-presentation-save',{...valid,[prefix+'enabled']:'0',[prefix+'image']:'',[prefix+'cta-url']:''}))
 }
})

test('Editorial banner and About values reject unsafe or oversized content and permit intentional hiding',()=>{
  const banner={'build-banner-enabled':'1','build-banner-eyebrow':'Tư vấn','build-banner-title':'PC cho bạn','build-banner-description':'Nội dung doanh nghiệp','build-banner-cta-label':'Liên hệ','build-banner-cta-url':'/contact'}
  assert.doesNotThrow(()=>validateAction('admin-presentation-save',banner))
  for(const change of [{'build-banner-enabled':true},{'build-banner-enabled':'2'},{'build-banner-title':'x'.repeat(201)},{'build-banner-description':'x'.repeat(1001)},{'build-banner-cta-url':'https://evil.invalid'},{'build-banner-cta-label':'<script>bad</script>'}])assert.throws(()=>validateAction('admin-presentation-save',{...banner,...change}),ValidationError)
  for(const slot of [1,2,3]){
    const prefix=`about-value-${slot}-`,value={[prefix+'enabled']:'1',[prefix+'title']:'Giá trị doanh nghiệp',[prefix+'description']:'Cam kết có thể biên tập'}
    assert.doesNotThrow(()=>validateAction('admin-presentation-save',value))
    for(const change of [{[prefix+'enabled']:false},{[prefix+'title']:'x'.repeat(201)},{[prefix+'description']:'<img src=x onerror=alert(1)>'}])assert.throws(()=>validateAction('admin-presentation-save',{...value,...change}),ValidationError)
    assert.doesNotThrow(()=>validateAction('admin-presentation-save',{...value,[prefix+'enabled']:'0',[prefix+'title']:'',[prefix+'description']:''}))
  }
})
