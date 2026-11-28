import { Compass } from 'lucide-react'
import tours from '../../tour/tours'
import { useTour } from '../../tour/useTour'

// "Getting started" progress: how many of this role's pages the user has toured. Hidden once all are explored.
export default function OnboardingCard({ links }) {
  const { seen, start, available } = useTour()
  const pages = links.filter((l) => tours[l.to])
  const done = pages.filter((l) => seen.includes(l.to)).length
  if (done === pages.length) return null

  return (
    <div className="onboard-card">
      <div className="d-flex align-items-center gap-2 mb-1">
        <Compass size={15} aria-hidden className="onboard-icon" />
        <span className="fw-semibold small text-white">Getting started</span>
      </div>
      <div className="onboard-text">{done} of {pages.length} pages explored</div>
      <div className="onboard-bar" role="progressbar" aria-label="Pages explored" aria-valuenow={done} aria-valuemin={0} aria-valuemax={pages.length}>
        <span style={{ width: `${(done / pages.length) * 100}%` }} />
      </div>
      {available && <button type="button" className="btn btn-link btn-sm p-0 mt-2 onboard-link" onClick={() => start()}>Replay this page’s tour</button>}
    </div>
  )
}
