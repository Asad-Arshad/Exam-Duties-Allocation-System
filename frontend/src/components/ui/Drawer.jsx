import { Offcanvas } from 'react-bootstrap'

// Side panel for create/edit forms; Esc and the backdrop close it.
export default function Drawer({ title, onClose, children }) {
  return (
    <Offcanvas show onHide={onClose} placement="end" aria-labelledby="drawer-title" role="dialog" aria-modal="true">
      <Offcanvas.Header closeButton>
        <Offcanvas.Title id="drawer-title" className="h5">{title}</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body className="d-flex flex-column">{children}</Offcanvas.Body>
    </Offcanvas>
  )
}
