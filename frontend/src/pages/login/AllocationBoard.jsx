import { useState } from 'react'
import { BellRing, CheckCircle2, RotateCcw, Zap } from 'lucide-react'

// Interactive "allocation running" board: initials pop into seats in a loop, each seat shows who and what on hover,
// and Replay restarts the run. The board tilts with the pointer via --px/--py set on the brand panel.
const rooms = ['Hall', 'R1', 'R2', 'R3']
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const people = [['AR', 'Ali Raza'], ['FN', 'Fatima Noor'], ['HM', 'Hina Malik'], ['SA', 'Sara Ahmed'], ['UT', 'Usman Tariq'],
  ['ZA', 'Zainab Ali'], ['BH', 'Bilal Hussain'], ['OF', 'Omar Farooq'], ['AS', 'Ayesha Siddiqui'], ['HI', 'Hamza Iqbal']]
const courses = ['CS101', 'MA101', 'PH101', 'EN101', 'CS102']
const colours = ['#4c5bd4', '#0e7490', '#b45309', '#be123c', '#15803d', '#7c3aed']

export default function AllocationBoard() {
  const [run, setRun] = useState(0)
  return (
    <div className="alloc-wrap">
      <div className="alloc-board">
        <div className="alloc-head">
          <span className="alloc-live" />Allocating · Exam week 10
          <button type="button" className="alloc-replay" onClick={() => setRun(run + 1)} aria-label="Replay the allocation animation">
            <RotateCcw size={12} aria-hidden />Replay
          </button>
        </div>
        <div className="alloc-grid" key={run} aria-hidden>
          <span />
          {days.map((d) => <span key={d} className="alloc-label">{d}</span>)}
          {rooms.map((room, r) => [
            <span key={room} className="alloc-label text-start">{room}</span>,
            ...days.map((day, c) => {
              const n = r * days.length + c
              const [initials, name] = people[(n * 3) % people.length]
              return (
                <span key={room + day} className={`alloc-seat ${n === 12 ? 'is-late' : ''}`} style={{ '--d': `${n * 0.32}s`, '--c': colours[n % colours.length] }}
                  data-tip={`${name} · ${courses[c]} · ${room}, ${day}`}>
                  {initials}
                </span>
              )
            }),
          ])}
          <span className="alloc-scan-layer"><span className="alloc-scan" /></span>
        </div>
        <div className="alloc-foot" aria-hidden>
          <span>Seats filled <strong className="figures">32 / 32</strong></span>
          <span className="alloc-bar" key={run}><i /></span>
        </div>
      </div>
      <span className="alloc-chip chip-a tone-gold" aria-hidden><i><Zap size={13} /></i>Allocated in <b>38 ms</b></span>
      <span className="alloc-chip chip-b tone-green" aria-hidden><i><CheckCircle2 size={13} /></i><b>0</b> clashes</span>
      <span className="alloc-chip chip-c tone-blue" aria-hidden><i><BellRing size={13} /></i>Faculty notified</span>
    </div>
  )
}
