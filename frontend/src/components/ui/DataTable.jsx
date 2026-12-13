import { Table } from 'react-bootstrap'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'

// columns: [{ label, value(item) for sorting, render(item) }]; sort: { label, dir } owned by the caller.
// On phones each row becomes a small card: every cell shows its column name from data-label (styles/base.css).
export default function DataTable({ columns, items, sort, onSort, rowKey = (item) => item.id, actions }) {
  const icon = (label) => {
    if (sort?.label !== label) return <ArrowUpDown size={13} className="opacity-50" aria-hidden />
    return sort.dir === 'asc' ? <ArrowUp size={13} aria-hidden /> : <ArrowDown size={13} aria-hidden />
  }

  return (
    <div className="table-wrap table-stack" data-tour="table">
      <Table hover>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.label} aria-sort={sort?.label === c.label ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
                {onSort && c.value ? <button type="button" className="sort-btn" onClick={() => onSort(c.label)}>{c.label}{icon(c.label)}</button> : c.label}
              </th>
            ))}
            {actions && <th className="text-end">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={rowKey(item)}>
              {columns.map((c) => <td key={c.label} data-label={c.label}>{c.render ? c.render(item) : c.value(item)}</td>)}
              {actions && <td className="text-end text-nowrap row-actions">{actions(item)}</td>}
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  )
}
