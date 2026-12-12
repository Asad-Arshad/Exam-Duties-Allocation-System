import { useEffect, useRef, useState } from 'react'
import { STORAGE_KEYS } from '@/constants/storageKeys'
import { readStored } from '@/hooks/useStoredState'

const KEY = STORAGE_KEYS.examIqPosition
const EDGE = 12
const keySteps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

// Default spot: the bottom-right corner of the window.
const home = (size) => ({ x: window.innerWidth - size - 24, y: window.innerHeight - size - 24 })
const RETURN_MS = 450

const clamp = ({ x, y }, size) => ({
  x: Math.min(window.innerWidth - size - EDGE, Math.max(EDGE, x)),
  y: Math.min(window.innerHeight - size - EDGE, Math.max(EDGE, y)),
})

// Drag a fixed-position element anywhere (mouse, touch or arrow keys); a press without movement counts as a tap.
// The position is clamped to the viewport and remembered in localStorage.
export default function useDraggable(size, onTap) {
  const [pos, setPos] = useState(() => clamp(readStored(KEY, home(size)), size))
  const [dragging, setDragging] = useState(false)
  const [returning, setReturning] = useState(false)
  const drag = useRef(null)
  const returnTimer = useRef(null)

  useEffect(() => () => clearTimeout(returnTimer.current), [])

  // Slide back to the bottom-right corner; `returning` lets the caller animate the move.
  const resetPosition = () => {
    clearTimeout(returnTimer.current)
    setReturning(true)
    setPos(clamp(home(size), size))
    returnTimer.current = setTimeout(() => setReturning(false), RETURN_MS)
  }

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(pos)) } catch { /* storage unavailable */ }
  }, [pos])

  useEffect(() => {
    const onResize = () => setPos((p) => clamp(p, size))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [size])

  const handlers = {
    onPointerDown: (e) => {
      if (e.button !== 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = { startX: e.clientX, startY: e.clientY, origin: pos, moved: false }
    },
    onPointerMove: (e) => {
      const d = drag.current
      if (!d) return
      const dx = e.clientX - d.startX
      const dy = e.clientY - d.startY
      if (!d.moved && Math.hypot(dx, dy) < 5) return
      d.moved = true
      setDragging(true)
      setPos(clamp({ x: d.origin.x + dx, y: d.origin.y + dy }, size))
    },
    onPointerUp: () => {
      const moved = drag.current?.moved
      drag.current = null
      setDragging(false)
      if (!moved) onTap()
    },
    // Enter/Space fire a click with detail 0 and no pointer events; mouse taps are handled in onPointerUp.
    onClick: (e) => { if (e.detail === 0) onTap() },
    onKeyDown: (e) => {
      const step = keySteps[e.key]
      if (!step) return
      e.preventDefault()
      const by = e.shiftKey ? 72 : 24
      setPos((p) => clamp({ x: p.x + step[0] * by, y: p.y + step[1] * by }, size))
    },
  }

  return { pos, dragging, returning, returnMs: RETURN_MS, resetPosition, handlers }
}
