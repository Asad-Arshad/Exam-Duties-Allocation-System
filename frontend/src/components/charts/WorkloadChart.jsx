import { Bar, CartesianGrid, ComposedChart, ResponsiveContainer, Scatter, Tooltip, XAxis, YAxis } from 'recharts'

// Each person's max duties is drawn as a short amber line across their bar.
const MaxMark = ({ cx, cy, width = 28 }) => <line x1={cx - width / 2} x2={cx + width / 2} y1={cy} y2={cy} className="max-mark" />

function Tip({ active, payload, clickable }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="chart-tip">
      <strong>{p.staffName}</strong>
      <div>{p.duties} duties · {p.totalHours} h</div>
      {p.maxDuties != null && <div className="text-muted">Max {p.maxDuties}</div>}
      {clickable && <div className="chart-tip-hint">Click to see their duties</div>}
    </div>
  )
}

// With onSelect, clicking a person's bar passes their row (e.g. to open their duties).
export default function WorkloadChart({ rows, height = 280, onSelect }) {
  const data = rows.map((r) => ({ ...r, short: r.staffName.split(' ')[0] }))
  return (
    <div className={`workload-chart ${onSelect ? 'is-clickable' : ''}`}>
      <div className="chart-legend small text-muted mb-2">
        <span><i className="legend-bar" /> Duties assigned</span>
        <span><i className="legend-max" /> Max duties</span>
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="short" tickLine={false} axisLine={false} interval={0} fontSize={12} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
          <Tooltip content={<Tip clickable={Boolean(onSelect)} />} cursor={{ className: 'chart-cursor' }} />
          <Bar dataKey="duties" radius={[4, 4, 0, 0]} maxBarSize={36} onClick={(bar) => onSelect?.(bar.payload)} />
          <Scatter dataKey="maxDuties" shape={<MaxMark />} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
