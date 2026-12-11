import ReactPaginate from "react-paginate"
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import { Button } from "../../admin/ui/AdminControls"
import type { Pagination } from "../types/store"
import { usePortal } from "../../admin/layout/portal-context"
import { currentRoute, publicHref, withQuery } from "../utils/routing"

// The package ships a CommonJS wrapper; normalize its default export for Vite.
const PaginationControl = (ReactPaginate as unknown as { default?: typeof ReactPaginate }).default ?? ReactPaginate

export default function RemotePager({ pagination, onPage, loading = false, error = "", onRetry, queryKey = "page" }: {
  pagination: Pagination
  onPage: (page: number) => void
  loading?: boolean
  error?: string
  onRetry?: () => void
  queryKey?: string
}) {
  const portal = usePortal()
  if (!loading && !error && pagination.totalPages <= 1) return null
  const last = Math.max(1, pagination.totalPages)
  const page = Math.max(1, Math.min(pagination.page, last))
  const route = currentRoute()
  return <nav className={`list-pagination ${portal ? "ta-pagination" : ""}`} aria-label="Phân trang danh sách" aria-busy={loading}>
    {error ? <div className="pagination-error"><p role="alert">{error}</p>{onRetry && <Button variant="neutral" onClick={onRetry}>Thử lại</Button>}</div> : <>
      <p className="pagination-summary" role="status">
        {loading ? (
          <span className="ta-inline-spin">
            <Loader2 size={15} className="ta-spin" aria-hidden="true" />
            <span>Đang tải dữ liệu…</span>
          </span>
        ) : `${pagination.total} kết quả · Trang ${page}/${last}`}
      </p>
      <PaginationControl
        containerClassName="pagination-controls"
        pageCount={last}
        forcePage={page - 1}
        pageRangeDisplayed={3}
        marginPagesDisplayed={1}
        breakLabel="…"
        breakAriaLabels={{ forward: "Đến các trang sau", backward: "Đến các trang trước" }}
        previousLabel={<ChevronLeft size={20} aria-hidden="true" />}
        nextLabel={<ChevronRight size={20} aria-hidden="true" />}
        previousAriaLabel="Trang trước"
        nextAriaLabel="Trang sau"
        ariaLabelBuilder={value => `Trang ${value}`}
        activeClassName="is-current"
        disabledClassName="is-disabled"
        selectedPageRel={null}
        disableInitialCallback
        hrefBuilder={value => publicHref(withQuery(route, { [queryKey]: value }))}
        onClick={() => loading ? false : undefined}
        onPageChange={({ selected }) => { if (!loading) onPage(selected + 1) }}
      />
    </>}
  </nav>
}
