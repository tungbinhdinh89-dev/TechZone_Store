import type { Plugin } from 'vite'

// Serve PHP public HTML at the frontend origin while Vite still owns source/HMR.
export default function seoDev(): Plugin {
  return {
    name: 'techzone-php-public-html', apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const url = request.url ?? '/', path = url.split('?')[0]
        if (!['GET', 'HEAD'].includes(request.method ?? 'GET') || path.startsWith('/@') || path.startsWith('/__') || /^\/(?:api|assets|uploads|images|src|node_modules|admin-assets|\.figma|\.vite)(?:\/|$)/.test(path) || /\.(?:js|mjs|ts|tsx|css|png|jpe?g|webp|svg|ico|woff2?|map)$/.test(path)) return next()
        try {
          const result = await fetch((process.env.BACKEND_URL || 'http://127.0.0.1:8000') + url, { method: request.method, headers: request.headers.cookie ? { Cookie: request.headers.cookie } : {}, redirect: 'manual', signal: AbortSignal.timeout(10000) })
          response.statusCode = result.status
          for (const name of ['content-type', 'cache-control', 'x-robots-tag', 'location']) if (result.headers.has(name)) response.setHeader(name, result.headers.get(name)!)
          for (const cookie of result.headers.getSetCookie()) response.appendHeader('Set-Cookie', cookie)
          let html = await result.text()
          if ((result.headers.get('content-type') || '').includes('text/html') && html.includes('data-store-route=')) {
            html = html.replace(/<script\b[^>]*src="\/admin-assets\/[^"]+"[^>]*><\/script>/g, '').replace(/<link\b[^>]*href="\/admin-assets\/[^"]+"[^>]*>/g, '')
            html = html.replace('</body>', '<script type="module" src="/src/main.tsx"></script></body>')
            html = await server.transformIndexHtml(url, html)
          }
          response.end(html)
        } catch {
          response.statusCode = 503; response.setHeader('Content-Type', 'text/html; charset=utf-8'); response.setHeader('X-Robots-Tag', 'noindex,follow')
          response.end('<!doctype html><html lang="vi"><head><meta charset="UTF-8"><title>Chưa kết nối được backend</title><meta name="robots" content="noindex,follow"></head><body><main><h1>Chưa kết nối được backend</h1><p>Khởi động PHP backend rồi tải lại trang.</p></main></body></html>')
        }
      })
    },
  }
}
