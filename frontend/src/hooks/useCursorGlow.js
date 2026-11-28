import { useEffect } from 'react'

// Sets --mx/--my on the card under the pointer so CSS can draw a soft light that follows it.
export default function useCursorGlow() {
  useEffect(() => {
    const onMove = (e) => {
      const card = e.target.closest?.('.card-hover, .slot-card')
      if (!card) return
      const box = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - box.left}px`)
      card.style.setProperty('--my', `${e.clientY - box.top}px`)
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => document.removeEventListener('pointermove', onMove)
  }, [])
}
