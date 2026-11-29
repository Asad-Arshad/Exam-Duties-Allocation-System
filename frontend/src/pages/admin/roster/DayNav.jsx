import { useEffect, useState } from 'react'

const short = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })

// Sticky row of exam days: a click scrolls to that day; the pill of the day on screen is highlighted.
// days: [{ date, short }] where short = slots missing invigilators on that day.
export default function DayNav({ days }) {
  const [active, setActive] = useState(days[0]?.date)
  const key = days.map((d) => d.date).join(',')

  useEffect(() => {
    const sections = key.split(',').map((date) => document.getElementById(`day-${date}`)).filter(Boolean)
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (visible) setActive(visible.target.id.slice(4))
    }, { rootMargin: '-140px 0px -55% 0px' })
    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [key])

  const jump = (date) => {
    setActive(date)
    document.getElementById(`day-${date}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  if (days.length < 2) return null
  return (
    <nav className="day-nav" aria-label="Jump to exam day" data-tour="day-nav">
      {days.map((d) => (
        <button key={d.date} type="button" className={`day-pill ${active === d.date ? 'is-active' : ''}`} onClick={() => jump(d.date)}
          aria-current={active === d.date ? 'true' : undefined}>
          {short(d.date)}
          {d.short > 0 && <span className="day-dot" title={`${d.short} slot(s) short`} aria-label={`${d.short} short`} />}
        </button>
      ))}
    </nav>
  )
}
