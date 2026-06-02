import type { ReactNode } from 'react'

type PaginatedListProps<T> = {
  items: T[]
  pageSize?: number
  page: number
  onPageChange: (page: number) => void
  totalPages?: number
  totalElements?: number
  serverSide?: boolean
  renderItem: (item: T) => ReactNode
}

export function PaginatedList<T>({
  items,
  pageSize = 10,
  page,
  onPageChange,
  totalPages: totalPagesProp,
  totalElements,
  serverSide = false,
  renderItem,
}: PaginatedListProps<T>) {
  const totalPages = serverSide
    ? Math.max(1, totalPagesProp ?? 1)
    : Math.max(1, Math.ceil(items.length / pageSize))
  const safePage = Math.min(page, totalPages - 1)
  const slice = serverSide ? items : items.slice(safePage * pageSize, safePage * pageSize + pageSize)

  return (
    <>
      <ul className="panel-data-list">{slice.map((item) => renderItem(item))}</ul>
      {totalPages > 1 && (
        <div className="pagination-bar">
          <button
            type="button"
            className="panel-cancel-btn"
            disabled={safePage === 0}
            onClick={() => onPageChange(safePage - 1)}
          >
            Anterior
          </button>
          <span className="pagination-info">
            Página {safePage + 1} de {totalPages}
            {totalElements != null && serverSide ? ` · ${totalElements} registros` : ''}
          </span>
          <button
            type="button"
            className="panel-cancel-btn"
            disabled={safePage >= totalPages - 1}
            onClick={() => onPageChange(safePage + 1)}
          >
            Próxima
          </button>
        </div>
      )}
    </>
  )
}
