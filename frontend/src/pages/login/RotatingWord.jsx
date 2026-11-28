// Cycles through words with a vertical slide (pure CSS); screen readers get the first word only.
export default function RotatingWord({ words }) {
  return (
    <span className="rotating-word">
      <span className="visually-hidden">{words[0]}</span>
      <span className="rotating-track" aria-hidden style={{ '--count': words.length }}>
        {[...words, words[0]].map((w, i) => <em key={i}>{w}</em>)}
      </span>
    </span>
  )
}
