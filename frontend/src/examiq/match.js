import { topics } from './knowledge'

// Words the assistant understands: everything in the topics plus the live-data vocabulary.
const extra = ['roster', 'generate', 'publish', 'published', 'vacancy', 'vacancies', 'duty', 'duties', 'leave', 'pending', 'workload',
  'unavailable', 'replace', 'faculty', 'session', 'sessions', 'allocation', 'schedule', 'approve', 'reject', 'version', 'draft',
  'export', 'dashboard', 'notification', 'invigilator', 'invigilators', 'status', 'request', 'upcoming', 'rooms', 'courses']
const words = (text) => text.split(/[^a-z0-9-]+/).filter(Boolean)
const vocabulary = new Set([...extra, ...topics.flatMap((t) => [t.question, ...t.keywords].flatMap((k) => words(k.toLowerCase())))])

function distance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    prev = row
  }
  return prev[b.length]
}

// Fixes likely typos ("rouster" -> "roster", "genrate" -> "generate"); short words and names are left alone.
function correct(word) {
  if (word.length < 5 || vocabulary.has(word) || /\d/.test(word)) return word
  const allowed = word.length >= 8 ? 2 : 1
  let best = word
  let bestDistance = allowed + 1
  vocabulary.forEach((v) => {
    const d = distance(word, v)
    if (d < bestDistance) { best = v; bestDistance = d }
  })
  return best
}

export const normalize = (raw) => words(raw.toLowerCase().replace(/[’']/g, '')).map(correct).join(' ')

// Keywords and questions normalised once, as word lists.
const index = topics.map((t) => ({ topic: t, question: normalize(t.question), keywords: t.keywords.map((k) => ({ size: k.length, parts: words(normalize(k)) })) }))

// A keyword matches when its words appear in order as word starts, allowing up to two filler words between them
// ("generate the roster", "add a teacher").
function contains(textWords, parts) {
  let last = -1
  for (const part of parts) {
    let found = -1
    for (let j = last + 1; j < textWords.length && (last < 0 || j - last <= 3); j++) {
      if (textWords[j].startsWith(part)) { found = j; break }
    }
    if (found < 0) return false
    last = found
  }
  return true
}

// Best topic for the role (or, with other=true, for the other role) by matched keywords; longer phrases count more.
export function bestTopic(text, role, other = false) {
  const candidates = index.filter((e) => e.topic.roles.includes(role) !== other)
  const exact = candidates.find((e) => e.question === text)
  if (exact) return exact.topic
  const textWords = words(text)
  let best = null
  let bestScore = 0
  candidates.forEach((e) => {
    const score = e.keywords.reduce((sum, k) => (contains(textWords, k.parts) ? sum + k.size : sum), 0)
    if (score > bestScore) { best = e.topic; bestScore = score }
  })
  return best
}

// Up to three questions sharing meaningful words with the text, for a "did you mean" reply.
export function suggestions(text, role) {
  const asked = new Set(words(text).filter((w) => w.length > 3))
  return topics
    .filter((t) => t.roles.includes(role))
    .map((t) => ({ q: t.question, score: words(`${t.question} ${t.keywords.join(' ')}`.toLowerCase()).filter((w) => asked.has(w)).length }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((s) => s.q)
}
