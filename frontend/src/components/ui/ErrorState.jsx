import { RotateCw, WifiOff } from 'lucide-react'
import Button from './Button'

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="state" role="alert">
      <span className="state-icon tone-danger"><WifiOff size={24} aria-hidden /></span>
      <div className="fw-semibold text-body">Could not load this</div>
      <div className="small mt-1">{message}</div>
      {onRetry && <Button variant="outline-secondary" size="sm" className="mt-3" icon={RotateCw} onClick={onRetry}>Retry</Button>}
    </div>
  )
}
