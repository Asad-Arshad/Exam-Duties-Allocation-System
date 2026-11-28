import { forwardRef } from 'react'
import { Button as BsButton, Spinner } from 'react-bootstrap'

// Bootstrap button with an optional leading icon and a loading state that disables it.
const Button = forwardRef(function Button({ loading = false, icon: Icon, children, disabled, ...props }, ref) {
  return (
    <BsButton ref={ref} disabled={disabled || loading} {...props}>
      {loading ? <Spinner animation="border" size="sm" aria-hidden /> : Icon && <Icon size={16} aria-hidden />}
      {children}
    </BsButton>
  )
})

export default Button
