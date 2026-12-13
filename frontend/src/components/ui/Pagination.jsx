import { Form } from 'react-bootstrap'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Button from './Button'

export default function Pagination({ page, pageSize, total, onPage, onPageSize }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  return (
    <div className="pager d-flex flex-wrap align-items-center gap-2 mt-3 small text-muted">
      <span className="me-auto">Showing {from}-{Math.min(page * pageSize, total)} of {total}</span>
      <Form.Select size="sm" style={{ width: 'auto' }} value={pageSize} onChange={(e) => onPageSize(Number(e.target.value))} aria-label="Rows per page">
        {[10, 25, 50].map((n) => <option key={n} value={n}>{n} / page</option>)}
      </Form.Select>
      {/* Kept together so the page buttons never wrap onto separate lines on a phone. */}
      <div className="d-flex align-items-center gap-2">
        <Button size="sm" variant="outline-secondary" className="btn-icon" aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)} icon={ChevronLeft} />
        <span>{page} / {pages}</span>
        <Button size="sm" variant="outline-secondary" className="btn-icon" aria-label="Next page" disabled={page >= pages} onClick={() => onPage(page + 1)} icon={ChevronRight} />
      </div>
    </div>
  )
}
