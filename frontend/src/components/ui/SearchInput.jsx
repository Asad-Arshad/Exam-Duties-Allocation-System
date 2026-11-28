import { useEffect, useRef } from 'react'
import { Form } from 'react-bootstrap'
import { Search } from 'lucide-react'

// Pressing "/" anywhere outside a text field focuses this box.
export default function SearchInput({ value, onChange, placeholder = 'Search', label = 'Search' }) {
  const ref = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.target.closest('input, textarea, select, [contenteditable]')) return
      e.preventDefault()
      ref.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="input-icon" data-tour="search" style={{ minWidth: 0, flex: '1 1 220px', maxWidth: 360 }}>
      <Search size={16} aria-hidden />
      <Form.Control ref={ref} type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={`${placeholder}  ( / )`} aria-label={label} />
    </div>
  )
}
