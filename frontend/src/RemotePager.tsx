import { Button } from "./tailadmin/controls"
import type { Pagination } from "./data"
import { usePortal } from "./tailadmin/PortalContext"
import { currentRoute, withQuery } from "./routing"
import { NavLink } from "./ui"

export default function RemotePager({
  pagination,
  onPage,
  loading = false,
  error = "",
  onRetry,
}: {
  pagination: Pagination
  onPage: (page: number) => void
  loading?: boolean
  error?: string
  onRetry?: () => void
}) {
  const portal=usePortal()
  if(portal){
    const last=Math.max(1,pagination.totalPages)
    const pages=Array.from({length:Math.min(5,last)},(_,index)=>Math.max(1,Math.min(pagination.page-2,last-4))+index)
    return <nav className="ta-pagination" aria-label="Phân trang danh sách" aria-busy={loading}>
      {error?<div><p role="alert">{error}</p><Button variant="neutral" onClick={()=>onRetry?.()}>Thử lại</Button></div>:<span aria-live="polite">{loading?'Đang tải dữ liệu…':`${pagination.total} kết quả · Trang ${pagination.page}/${last}`}</span>}
      <div className="flex gap-md"><Button variant="neutral" disabled={loading||pagination.page<=1} onClick={()=>onPage(pagination.page-1)}>Trước</Button><div className="ta-pagination-pages">{pages.map(page=><Button key={page} variant="subtle" aria-label={`Trang ${page}`} aria-current={page===pagination.page?'page':undefined} disabled={loading} onClick={()=>onPage(page)}>{page}</Button>)}</div><Button variant="neutral" disabled={loading||pagination.page>=last} onClick={()=>onPage(pagination.page+1)}>Sau</Button></div>
    </nav>
  }
  const route=currentRoute(),publicList=['/products','/news','/services','/pricing','/faq'].includes(route.split('?')[0])
  return (
    <div className="pagination" aria-live="polite">
      {error ? (
        <p role="alert">{error}</p>
      ) : (
        <>
          {publicList && !loading && pagination.page>1 ? <NavLink to={withQuery(route,{page:pagination.page-1})} onClick={event=>{event.preventDefault();onPage(pagination.page-1)}}>Trang trước</NavLink> : <Button
            variant="neutral"
            disabled={loading || pagination.page <= 1}
            onClick={() => onPage(pagination.page - 1)}
          >
            Trang trước
          </Button>}
          <span>
            {loading
              ? "Đang tải…"
              : `${pagination.total} kết quả · Trang ${pagination.page}/${pagination.totalPages}`}
          </span>
          {publicList && !loading && pagination.page<pagination.totalPages ? <NavLink to={withQuery(route,{page:pagination.page+1})} onClick={event=>{event.preventDefault();onPage(pagination.page+1)}}>Trang sau</NavLink> : <Button
            variant="neutral"
            disabled={loading || pagination.page >= pagination.totalPages}
            onClick={() => onPage(pagination.page + 1)}
          >
            Trang sau
          </Button>}
        </>
      )}
    </div>
  )
}
