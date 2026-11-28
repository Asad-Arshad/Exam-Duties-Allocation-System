import { useEffect, useState } from 'react'

const visible = (el) => el && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0

// First visible element for a step: a CSS selector, or data-tour names (alternatives such as ['nav', 'menu'] for desktop/mobile).
function find(step) {
  const selectors = step.selector ? [step.selector] : (step.target ?? []).map((name) => `[data-tour="${name}"]`)
  return selectors.map((s) => document.querySelector(s)).find(visible)
}

// Tracks the step's element on screen; waits up to ~2.5 s for it (data may still be loading), then reports it missing.
export default function useTargetRect(step) {
  const [state, setState] = useState({ step: null, rect: null, missing: false })
  const centered = !step.selector && !step.target

  useEffect(() => {
    setState({ step, rect: null, missing: false })
    if (centered) return
    let el = null
    let frame = 0
    let tries = 0
    const measure = () => {
      if (!el) return
      const { top, left, width, height } = el.getBoundingClientRect()
      setState({ step, rect: { top, left, width, height }, missing: false })
    }
    const look = () => {
      el = find(step)
      if (el) {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' })
        measure()
        return
      }
      if (++tries > 150) { setState({ step, rect: null, missing: true }); return }
      frame = requestAnimationFrame(look)
    }
    look()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [step, centered])

  // Results measured for a previous step are ignored until this step has been looked up.
  const current = state.step === step
  return { rect: current ? state.rect : null, missing: current && state.missing }
}
