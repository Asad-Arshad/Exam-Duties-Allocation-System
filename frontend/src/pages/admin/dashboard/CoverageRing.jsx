import useCountUp from '../../../hooks/useCountUp'

const R = 52
const C = 2 * Math.PI * R

// Share of invigilator seats in the latest roster that have a person (assigned / (assigned + missing)).
export default function CoverageRing({ assigned, required }) {
  const percent = required ? Math.round((assigned / required) * 100) : 100
  const shown = useCountUp(percent)
  return (
    <figure className="coverage" aria-label={`${percent}% of invigilator seats filled`}>
      <svg viewBox="0 0 128 128" width="132" height="132" aria-hidden>
        <circle cx="64" cy="64" r={R} className="coverage-track" />
        <circle cx="64" cy="64" r={R} className="coverage-fill" strokeDasharray={C} strokeDashoffset={C * (1 - shown / 100)} />
      </svg>
      <figcaption>
        <span className="coverage-value figures">{shown}%</span>
        <span className="coverage-label">seats filled</span>
        <span className="coverage-sub figures">{assigned} / {required}</span>
      </figcaption>
    </figure>
  )
}
