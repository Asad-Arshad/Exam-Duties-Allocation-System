const palette = ['#4f46e5', '#0e7490', '#b45309', '#be123c', '#15803d', '#7c3aed', '#1d4ed8', '#a21caf']

const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')
const colourFor = (name) => palette[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % palette.length]

export default function Avatar({ name, size = 32 }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.4, background: colourFor(name) }} aria-hidden>
      {initials(name)}
    </span>
  )
}
