import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Lightbulb } from 'lucide-react'
import Button from '../components/ui/Button'
import { placeCard, spotlightBox } from './placement'
import useTargetRect from './useTargetRect'

// One page's coach marks: dims the page, spotlights the step's element and shows a tip card next to it.
export default function CoachMarks({ tour, index, direction, onStep, onClose }) {
  const step = tour.steps[index]
  const last = index === tour.steps.length - 1
  const { rect, missing } = useTargetRect(step)
  const cardRef = useRef(null)
  const nextRef = useRef(null)
  const [height, setHeight] = useState(220)
  const go = (i) => (i < 0 ? null : i >= tour.steps.length ? onClose() : onStep(i, i > index ? 1 : -1))

  // A step whose element is not on this screen (e.g. no data yet, or desktop-only) is skipped in the travel direction.
  useEffect(() => { if (missing) go(index + direction < 0 ? index + 1 : index + direction) })
  useLayoutEffect(() => { if (cardRef.current) setHeight(cardRef.current.offsetHeight) }, [index, rect])
  const shown = Boolean(rect)
  useEffect(() => { nextRef.current?.focus({ preventScroll: true }) }, [index, shown])
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(index + 1)
      if (e.key === 'ArrowLeft') go(index - 1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  if (missing || (!rect && (step.target || step.selector))) return <div className="coach-blocker" />
  const card = placeCard(rect, height)

  return (
    <div className="coach-layer">
      <div className="coach-blocker" />
      {rect ? <div className="coach-spotlight" style={spotlightBox(rect)} /> : <div className="coach-dim" />}
      <section ref={cardRef} className={`coach-card side-${card.side}`} style={{ top: card.top, left: card.left, width: card.width, '--arrow': `${card.arrow}px` }}
        role="dialog" aria-modal="true" aria-labelledby="coach-title" aria-describedby="coach-body" key={index}>
        <div className="d-flex align-items-center gap-2 mb-2">
          <span className="coach-icon"><Lightbulb size={15} aria-hidden /></span>
          <span className="coach-kicker">{tour.title}</span>
          <span className="coach-count figures ms-auto" aria-live="polite">{index + 1} / {tour.steps.length}</span>
        </div>
        <h2 id="coach-title" className="coach-title">{step.title}</h2>
        <p id="coach-body" className="coach-body">{step.body}</p>
        <div className="coach-dots" aria-hidden>{tour.steps.map((s, i) => <span key={i} className={i === index ? 'on' : i < index ? 'done' : ''} />)}</div>
        <div className="d-flex align-items-center gap-2 mt-3">
          <button type="button" className="btn btn-link btn-sm px-0 coach-skip" onClick={onClose}>{last ? 'Close' : 'Skip tour'}</button>
          {index > 0 && <Button size="sm" variant="outline-secondary" className="ms-auto" icon={ArrowLeft} onClick={() => go(index - 1)}>Back</Button>}
          <Button ref={nextRef} size="sm" className={index > 0 ? '' : 'ms-auto'} icon={last ? Check : ArrowRight} onClick={() => go(index + 1)}>
            {last ? 'Got it' : 'Next'}
          </Button>
        </div>
      </section>
    </div>
  )
}
