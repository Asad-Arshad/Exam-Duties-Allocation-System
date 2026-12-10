import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { useTour } from '../tour/useTour'
import ChatPanel from './ChatPanel'
import useChat from './useChat'
import useDraggable from './useDraggable'

const SIZE = 60
const GAP = 12

const fit = (value, max) => Math.min(max, Math.max(GAP, value))

// Opens the panel above or below the launcher when it fits there, otherwise beside it; always inside the viewport.
function panelBox({ x, y }) {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const width = Math.min(390, vw - GAP * 2)
  const height = Math.min(580, vh - SIZE - GAP * 4)
  const alignedLeft = fit(x + SIZE / 2 > vw / 2 ? x + SIZE - width : x, vw - width - GAP)
  if (y - height - GAP >= GAP) return { width, height, left: alignedLeft, top: y - height - GAP }
  if (y + SIZE + GAP + height <= vh - GAP) return { width, height, left: alignedLeft, top: y + SIZE + GAP }
  const top = fit(y + SIZE / 2 - height / 2, vh - height - GAP)
  if (x - width - GAP >= GAP) return { width, height, top, left: x - width - GAP }
  if (x + SIZE + GAP + width <= vw - GAP) return { width, height, top, left: x + SIZE + GAP }
  return { width, height, top: fit(y + SIZE + GAP, vh - height - GAP), left: alignedLeft }
}

// Exam Duties IQ: a draggable assistant that answers questions about EDAS and the user's live data.
// Its own coach-mark tour runs the first time it is opened.
export default function ExamIQ() {
  const [open, setOpen] = useState(false)
  const { user } = useAuth()
  const navigate = useNavigate()
  const chat = useChat(user.role)
  const tour = useTour()
  const firstTime = !tour.seen.includes('exam-iq')

  const toggle = () => {
    if (!open && firstTime) setTimeout(() => tour.start('exam-iq'), 450)
    setOpen(!open)
  }
  const { pos, dragging, returning, returnMs, resetPosition, handlers } = useDraggable(SIZE, toggle)
  // While returning to the corner, the launcher and panel glide instead of jumping.
  const glide = returning ? `left ${returnMs}ms cubic-bezier(0.3, 0.7, 0.2, 1), top ${returnMs}ms cubic-bezier(0.3, 0.7, 0.2, 1)` : undefined

  return (
    <>
      {open && <ChatPanel style={{ ...panelBox(pos), transition: glide }} messages={chat.messages} typing={chat.typing} onSend={chat.send} onNavigate={navigate} onReset={chat.reset} onTour={() => tour.start('exam-iq')} onHome={resetPosition} onClose={() => setOpen(false)} />}
      <button type="button" className={`iq-launcher ${dragging ? 'is-dragging' : ''} ${open ? 'is-open' : ''}`} style={{ left: pos.x, top: pos.y, width: SIZE, height: SIZE, transition: glide && `${glide}, transform 180ms ease, box-shadow 180ms ease` }}
        aria-label={open ? 'Close Exam Duties IQ' : 'Open Exam Duties IQ assistant (drag or use arrow keys to move)'} aria-expanded={open} title="Exam Duties IQ - drag me anywhere"
        data-tour="iq-launcher" {...handlers}>
        <Sparkles size={26} aria-hidden />
        <span className="iq-launcher-label" aria-hidden>IQ</span>
        {firstTime && <span className="iq-new" aria-hidden>New</span>}
      </button>
    </>
  )
}
