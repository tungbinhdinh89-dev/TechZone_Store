import { useEffect, useRef } from 'react'
import { useShop } from '../state/shop-context'

function meta(key: string, value: string, property = false) {
  const attribute = property ? 'property' : 'name'
  let node = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
  if (!node) { node = document.createElement('meta'); node.setAttribute(attribute, key); document.head.append(node) }
  node.content = value
}
function canonical(value: string | null) {
  document.head.querySelectorAll('link[rel="canonical"]').forEach(node => node.remove())
  document.head.querySelectorAll('meta[property="og:url"]').forEach(node => node.remove())
  if (value) { const link = document.createElement('link'); link.rel = 'canonical'; link.href = value; document.head.append(link); meta('og:url', value, true) }
}
export default function SeoMetadata({ route }: { route: string }) {
  const { db } = useShop()
  const applied = useRef(document.getElementById('root')?.dataset.storeRoute ?? '')
  useEffect(() => {
    const controller = new AbortController()
    if (route.startsWith('/admin')) { meta('robots', 'noindex,nofollow'); canonical(null); return () => controller.abort() }
    if (applied.current !== route) { meta('robots', 'noindex,follow'); canonical(null) }
    fetch('/api/seo?route=' + encodeURIComponent(route), { credentials: 'same-origin', signal: controller.signal })
      .then(async response => {
        const payload = await response.json(), data = payload.data
        if (!data || typeof data.title !== 'string') throw new Error('Metadata unavailable')
        if (controller.signal.aborted) return
        document.title = data.title
        meta('description', data.description); meta('keywords', data.keywords); meta('robots', data.robots)
        meta('og:title', data.title, true); meta('og:description', data.description, true)
        meta('og:type', route.startsWith('/news/') ? 'article' : 'website', true)
        canonical(data.canonical); applied.current = route
      })
      .catch(() => { if (!controller.signal.aborted) { meta('robots', 'noindex,follow'); canonical(null) } })
    return () => controller.abort()
  }, [route, db.revision])
  return null
}
