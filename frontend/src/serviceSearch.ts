export function parseServiceSearch(route: string) {
  const params = new URLSearchParams(route.split("?")[1])
  const query = (params.get("q") ?? "").trim()
  const rawPage = params.get("page") || "1"
  const validPage = /^[1-9][0-9]*$/.test(rawPage) && Number(rawPage) <= 1000000
  return { query, page: validPage ? Number(rawPage) : 1,
    error: [...query].length > 100 ? "Từ khóa tối đa 100 ký tự." : !validPage ? "Số trang không hợp lệ." : "" }
}

export function serviceSearchRoute(pricing: boolean, query: string, page = 1) {
  const params = new URLSearchParams()
  if (query.trim()) params.set("q", query.trim())
  if (page > 1) params.set("page", String(page))
  return `${pricing ? "/pricing" : "/services"}${params.size ? `?${params}` : ""}`
}
