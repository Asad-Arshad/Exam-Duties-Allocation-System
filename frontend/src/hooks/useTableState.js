import { useMemo, useState } from 'react'

const text = (v) => String(v ?? '').toLowerCase()

// Client-side search, sort and pagination over a loaded list; columns need { label, value(item) } and may add
// sortValue(item) when the shown text does not sort correctly (e.g. dates shown as dd/mm/yyyy).
export default function useTableState(items, columns) {
  const [search, setSearchText] = useState('')
  const [sort, setSort] = useState(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSizeValue] = useState(25)

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    const found = needle ? items.filter((item) => columns.some((c) => text(c.value(item)).includes(needle))) : items
    const column = columns.find((c) => c.label === sort?.label)
    if (!column) return found
    const factor = sort.dir === 'asc' ? 1 : -1
    const key = column.sortValue ?? column.value
    return [...found].sort((a, b) => factor * String(key(a) ?? '').localeCompare(String(key(b) ?? ''), undefined, { numeric: true }))
  }, [items, columns, search, sort])

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pages)

  return {
    rows: filtered.slice((current - 1) * pageSize, current * pageSize),
    total: filtered.length,
    search,
    setSearch: (value) => { setSearchText(value); setPage(1) },
    sort,
    toggleSort: (label) => setSort(sort?.label === label && sort.dir === 'asc' ? { label, dir: 'desc' } : { label, dir: 'asc' }),
    page: current,
    setPage,
    pageSize,
    setPageSize: (size) => { setPageSizeValue(size); setPage(1) },
  }
}
