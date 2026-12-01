import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'

export default async function verifyBrowser({root,base,admin,data,png,token,libraryPath}){
 const {chromium}=createRequire(join(process.env.PROMOTIONS_BROWSER_ROOT,'package.json'))('playwright')
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const directory=join(root,'frontend/tests/evidence/promotions-86')
 await mkdir(directory,{recursive:true})
 const checks=[],writes=[],errors=[]
 const clean=html=>html.replaceAll(token,'0000000000000000').replaceAll(base,'http://example.test').replaceAll(data.password,'REDACTED')
 try{
   const context=await browser.newContext({viewport:{width:1440,height:1000}})
   // Remote font latency is unrelated to CMS persistence and can prevent networkidle.
   await context.route('https://fonts.googleapis.com/**',route=>route.abort())
   await context.route('https://fonts.gstatic.com/**',route=>route.abort())
   const split=admin.cookie.indexOf('=')
   await context.addCookies([{name:admin.cookie.slice(0,split),value:admin.cookie.slice(split+1),url:base}])
   const page=await context.newPage();page.setDefaultTimeout(15000)
   page.on('request',request=>{if(request.method()==='POST')writes.push(new URL(request.url()).pathname)})
   page.on('pageerror',error=>errors.push(error.message))
   const snapshot=async()=> (await(await fetch(base+'/api/store')).json()).data.presentation
   const open=async()=>{await page.goto(base+'/admin/presentation');await page.locator('[name="promo-gpu-title"]').waitFor();await page.waitForLoadState('networkidle')}
   const group=kind=>page.locator('section.surface.form-stack').filter({has:page.getByRole('heading',{name:kind==='gpu'?'Thẻ quảng bá GPU':'Thẻ quảng bá màn hình',exact:true})})
   const save=async()=>{
     const saved=page.waitForResponse(response=>response.url().endsWith('/admin-presentation-save')&&response.request().method()==='POST')
     await page.getByRole('button',{name:'Lưu nội dung public',exact:true}).click()
     assert.equal((await saved).status(),200)
     await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(button=>button.textContent==='Lưu nội dung public'&&!button.disabled))
   }
   const home=async()=>{await page.goto(base+'/admin#/');await page.locator('.hero-layout').waitFor();await page.waitForLoadState('networkidle')}
   const before=await snapshot()
   await home();await page.locator('.hero-promos').screenshot({path:join(directory,'before.png')})
   await open()
   await page.locator('[name="promo-gpu-title"]').fill('Thay đổi chưa lưu')
   await group('gpu').getByLabel('Tải ảnh thẻ mới',{exact:true}).setInputFiles({name:'cancel.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')})
   await group('gpu').locator('img[src^="blob:"]').waitFor()
   await page.getByRole('button',{name:'Hủy thay đổi',exact:true}).click()
   assert.equal(await page.locator('[name="promo-gpu-title"]').inputValue(),before['promo-gpu-title'])
   assert.deepEqual(await snapshot(),before)
   assert.equal(writes.length,0,'Cancel must not upload or persist')
   checks.push('Hủy chữ/ảnh preview không upload, không đổi DB/public; form trở lại dữ liệu đã lưu')

   await page.locator('[name="promo-gpu-cta-url"]').fill('https://evil.invalid')
   await page.getByRole('button',{name:'Lưu nội dung public',exact:true}).click()
   await page.locator('.form-error').first().waitFor()
   assert.equal(writes.length,0,'Client validation must block transport')
   await page.getByRole('button',{name:'Hủy thay đổi',exact:true}).click()
   await group('gpu').getByLabel('Tải ảnh thẻ mới',{exact:true}).setInputFiles({name:'bad.txt',mimeType:'text/plain',buffer:Buffer.from('not an image')})
   await page.getByText('Chỉ nhận JPG/PNG/WebP tối đa 5 MB.',{exact:true}).waitFor()
   assert.equal(writes.length,0)
   await page.getByRole('button',{name:'Hủy thay đổi',exact:true}).click()
   checks.push('CTA ngoài và file sai bị chặn ở client trước transport')

   for(const kind of ['gpu','monitor']){
     await page.locator(`[name="promo-${kind}-title"]`).fill(kind==='gpu'?'GPU mới từ CMS\nĐúng nhu cầu của bạn':'Màn hình mới từ CMS')
     await page.locator(`[name="promo-${kind}-description"]`).fill('Nội dung biên tập '+kind)
     await page.locator(`[name="promo-${kind}-image-alt"]`).fill('Ảnh mới '+kind)
     await page.locator(`[name="promo-${kind}-cta-label"]`).fill('Tư vấn '+kind)
     await page.locator(`[name="promo-${kind}-cta-url"]`).fill(kind==='gpu'?'/contact':'/products?category=monitor')
   }
   await group('gpu').getByLabel(/^Chọn ảnh thẻ từ thư viện/).selectOption(libraryPath)
   await group('monitor').getByLabel('Tải ảnh thẻ mới',{exact:true}).setInputFiles({name:'monitor.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')})
   await group('monitor').locator('img[src^="blob:"]').waitFor()
   await save()
   const after=await snapshot()
   assert.equal(after['promo-gpu-image'],libraryPath)
   assert.ok(after['promo-monitor-image'].startsWith('/uploads/site/'))
   assert.notEqual(after['promo-monitor-image'],libraryPath)
   await page.reload();await page.waitForLoadState('networkidle')
   assert.equal(await page.locator('[name="promo-gpu-title"]').inputValue(),after['promo-gpu-title'])
   assert.equal(await group('monitor').locator('.cms-image-preview').getAttribute('src'),after['promo-monitor-image'])
   await group('gpu').evaluate(element=>window.scrollTo({top:element.getBoundingClientRect().top+window.scrollY-100,behavior:'instant'}))
   await page.screenshot({path:join(directory,'cms-gpu.png'),animations:'disabled'})
   await writeFile(join(directory,'cms.html'),clean(await page.content()))
   await home()
   assert.equal(await page.locator('.promo-gpu h2').innerText(),after['promo-gpu-title'])
   assert.equal(await page.locator('.promo-monitor h2').innerText(),after['promo-monitor-title'])
   for(const kind of ['gpu','monitor']){
     assert.equal(await page.locator(`.promo-${kind} > img`).getAttribute('src'),after[`promo-${kind}-image`])
     assert.equal(await page.locator(`.promo-${kind} > img`).getAttribute('alt'),after[`promo-${kind}-image-alt`])
     assert.equal((await fetch(base+after[`promo-${kind}-image`])).status,200)
   }
   await page.locator('.hero-promos').screenshot({path:join(directory,'after.png')})
   await writeFile(join(directory,'home.html'),clean(await page.content()))
   await page.locator('.promo-gpu').getByRole('button',{name:'Tư vấn gpu',exact:true}).click()
   await page.waitForURL('**#/contact')
   checks.push('Cả hai thẻ cập nhật chữ/ảnh/alt/CTA từ DB sau reload; chọn ảnh thư viện và upload riêng thực sự thay ảnh public; CTA đúng đích')

   await open();await group('gpu').getByLabel('Hiển thị thẻ',{exact:true}).selectOption('0');await save()
   await home();assert.equal(await page.locator('.promo-gpu').count(),0);assert.equal(await page.locator('.promo-monitor').count(),1)
   await open();await group('monitor').getByRole('button',{name:'Gỡ ảnh khỏi vị trí này',exact:true}).click();await save()
   await home();assert.equal(await page.locator('.promo-monitor > img').count(),0)
   await open();await group('monitor').getByLabel('Hiển thị thẻ',{exact:true}).selectOption('0');await save()
   await home();assert.equal(await page.locator('.hero-promos').count(),0);assert.equal(await page.locator('.hero-layout-no-promos').count(),1)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   await page.setViewportSize({width:360,height:900})
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   await page.locator('.hero-layout').screenshot({path:join(directory,'mobile.png')})
   checks.push('Tắt độc lập, gỡ ảnh không render src rỗng; tắt cả hai thu gọn grid; desktop/mobile không overflow')
   const final=await snapshot()
   for(const [key,value]of Object.entries(before))if(!key.startsWith('promo-'))assert.equal(final[key],value)
   assert.deepEqual(errors,[])
   await writeFile(join(directory,'report.json'),JSON.stringify({browser:browser.version(),database:'isolated _test',checks,pageErrors:errors,postActions:writes},null,2)+'\n')
   console.log('[PASS] Chrome CMS promotions: cancel/validation/library/upload/reload/CTA/hide/unlink/mobile; no JS errors')
 }finally{await browser.close()}
}
