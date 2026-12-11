import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import usePageTitle from '@/hooks/usePageTitle'
import { ROUTES } from '@/constants/routes'

export default function NotFound() {
  usePageTitle('Page not found')
  return (
    <div className="d-flex flex-column align-items-center justify-content-center text-center p-4" style={{ minHeight: '100vh' }}>
      <span className="state-icon tone-accent mb-3"><Compass size={26} aria-hidden /></span>
      <div className="display-5 fw-bold">404</div>
      <h1 className="h4 mt-2">Page not found</h1>
      <p className="text-muted">The page you are looking for does not exist or has moved.</p>
      <Link to={ROUTES.home} className="btn btn-primary mt-2">Go to home</Link>
    </div>
  )
}
