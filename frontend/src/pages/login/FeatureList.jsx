import { useEffect, useState } from 'react'
import { BellRing, Scale, Zap } from 'lucide-react'

const features = [
  [Zap, 'Allocates in seconds', 'Generate a fair draft for the whole exam week with one click.'],
  [Scale, 'Fair workloads', 'Duties are spread by hours and never go above anyone’s limit.'],
  [BellRing, 'Everyone in the loop', 'Faculty see duty changes and leave decisions the moment they happen.'],
]

// Three features; the active one opens with a short explanation. It advances every few seconds,
// pauses while hovered, and any item opens on click, hover or keyboard focus.
export default function FeatureList() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return undefined
    const timer = setInterval(() => setActive((i) => (i + 1) % features.length), 4500)
    return () => clearInterval(timer)
  }, [paused])

  return (
    <ul className="feature-list login-reveal" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {features.map(([Icon, title, text], i) => (
        <li key={title}>
          <button type="button" className={`feature-item ${i === active ? 'is-active' : ''}`} aria-expanded={i === active}
            onClick={() => setActive(i)} onMouseEnter={() => setActive(i)} onFocus={() => { setActive(i); setPaused(true) }} onBlur={() => setPaused(false)}>
            <span className="feature-icon"><Icon size={18} aria-hidden /></span>
            <span className="min-w-0">
              <strong>{title}</strong>
              <span className="feature-text">{text}</span>
            </span>
            {i === active && !paused && <span className="feature-progress" key={active} aria-hidden />}
          </button>
        </li>
      ))}
    </ul>
  )
}
