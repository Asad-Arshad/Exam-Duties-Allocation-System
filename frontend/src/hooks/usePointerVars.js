import { useEffect, useRef } from 'react'

// Writes the pointer position over an element as CSS variables --px / --py (0..1, 0.5 = centre) for hover effects
// such as tilt, parallax or a spotlight. Resets to the centre when the pointer leaves; does nothing for reduced motion.
export default function usePointerVars() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const set = (x, y) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--px', x.toFixed(3))
        el.style.setProperty('--py', y.toFixed(3))
      })
    }
    const onMove = (e) => {
      const box = el.getBoundingClientRect()
      set((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height)
    }
    const onLeave = () => set(0.5, 0.5)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return ref
}
