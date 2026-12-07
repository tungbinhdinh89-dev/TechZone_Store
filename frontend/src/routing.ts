export function publicHref(route: string, productSlug?: string): string {
  if (!route.startsWith('/') || route.startsWith('//') || /[\\\r\n\0#]/.test(route)) return '/'
  if (/^\/product\/[1-9][0-9]*$/.test(route) && productSlug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(productSlug)) return '/products/' + productSlug
  return /^\/admin(?:[/?]|$)/.test(route) ? '/api' + route : route
}

export function readRoute(location: Pick<Location, 'hash' | 'pathname' | 'search'>, state?: { techzoneRoute?: string } | null, boot?: { path: string; route?: string }): string {
  if (location.hash.startsWith('#/')) return location.hash.slice(1)
  if (typeof state?.techzoneRoute === 'string' && state.techzoneRoute.startsWith('/') && !state.techzoneRoute.startsWith('//')) return state.techzoneRoute
  const pathname = location.pathname.replace(/^\/api(?=\/admin(?:\/|$))/, '')
  const path = pathname + location.search
  return path === boot?.path && boot.route ? boot.route : path
}

const boot = typeof window === 'undefined' ? undefined : { path: window.location.pathname + window.location.search, route: document.getElementById('root')?.dataset.storeRoute }
export function currentRoute(): string { return readRoute(window.location, window.history.state, boot) }

export function withQuery(route: string, updates: Record<string, string | number | null | undefined>): string {
  const [path, query] = route.split('?'), params = new URLSearchParams(query)
  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === undefined || value === '' || (key === 'page' && String(value) === '1')) params.delete(key)
    else params.set(key, String(value))
  }
  return path + (params.size ? '?' + params.toString() : '')
}
export function replaceRoute(route: string) {
  if (window.location.hash.startsWith('#/') && !/^\/admin(?:[/?]|$)/.test(route)) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search + '#' + route)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    window.history.replaceState({ techzoneRoute: route }, '', publicHref(route))
    window.dispatchEvent(new PopStateEvent('popstate'))
  }
}
