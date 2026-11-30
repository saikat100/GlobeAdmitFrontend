import { useState } from 'react'

export function usePagination(initialLimit = 10) {
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(initialLimit)
  const [total, setTotal] = useState(0)
  const totalPages = Math.ceil(total / limit)
  return {
    page, limit, total, totalPages,
    setPage, setLimit, setTotal,
    hasNext: page < totalPages,
    hasPrev: page > 1,
    nextPage: () => setPage(p => Math.min(p + 1, totalPages)),
    prevPage: () => setPage(p => Math.max(p - 1, 1)),
    reset: () => setPage(1),
  }
}
