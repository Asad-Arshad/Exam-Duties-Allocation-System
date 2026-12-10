import { useEffect, useRef, useState } from 'react'
import { ArrowDownRight, CircleHelp, RotateCcw, SendHorizontal, Sparkles, X } from 'lucide-react'
import Message from './Message'

// The chat window: header, conversation, suggestion chips for the latest answer, and the input row.
export default function ChatPanel({ style, messages, typing, onSend, onNavigate, onReset, onTour, onHome, onClose }) {
  const [text, setText] = useState('')
  const listRef = useRef(null)
  const inputRef = useRef(null)
  const chips = messages.at(-1)?.from === 'bot' && !typing ? messages.at(-1).chips : []

  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }) }, [messages, typing])
  useEffect(() => { inputRef.current?.focus() }, [])

  const submit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    onSend(text.trim())
    setText('')
  }

  return (
    <section className="iq-panel" style={style} role="dialog" aria-label="Exam Duties IQ assistant" data-tour="iq-panel"
      onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <header className="iq-head">
        <span className="iq-head-mark"><Sparkles size={17} aria-hidden /></span>
        <div className="me-auto min-w-0">
          <div className="iq-title">Exam Duties IQ</div>
          <div className="iq-sub">Ask about rosters, duties and leave</div>
        </div>
        <button type="button" className="iq-icon-btn" onClick={onTour} aria-label="Exam Duties IQ tour" title="Tour" data-tour="iq-tour"><CircleHelp size={17} /></button>
        <button type="button" className="iq-icon-btn" onClick={onReset} aria-label="Start a new chat" title="New chat"><RotateCcw size={16} /></button>
        <button type="button" className="iq-icon-btn" onClick={onHome} aria-label="Move Exam Duties IQ back to the bottom-right corner" title="Move back to corner"><ArrowDownRight size={17} /></button>
        <button type="button" className="iq-icon-btn" onClick={onClose} aria-label="Close Exam Duties IQ" title="Close"><X size={18} /></button>
      </header>
      <div className="iq-list" ref={listRef} aria-live="polite">
        {messages.map((m) => <Message key={m.id} from={m.from} lines={m.lines} links={m.links} onNavigate={onNavigate} />)}
        {typing && <div className="iq-msg from-bot"><span className="iq-avatar" aria-hidden /><div className="iq-bubble iq-typing" aria-label="Exam Duties IQ is typing"><i /><i /><i /></div></div>}
      </div>
      {chips.length > 0 && (
        <div className="iq-chips" data-tour="iq-chips">
          {chips.map((c) => <button key={c} type="button" className="iq-chip" onClick={() => onSend(c)}>{c}</button>)}
        </div>
      )}
      <form className="iq-input" onSubmit={submit} data-tour="iq-input">
        <input ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about your exam duties..." aria-label="Message Exam Duties IQ" maxLength={300} />
        <button type="submit" className="iq-send" aria-label="Send" disabled={!text.trim()}><SendHorizontal size={17} /></button>
      </form>
    </section>
  )
}
