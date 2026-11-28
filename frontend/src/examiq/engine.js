import { starters } from './knowledge'
import { liveAnswer } from './liveAnswers'
import { bestTopic, normalize, suggestions } from './match'

// "How do I...", "what is..." questions want an explanation first, unless they ask about the user's own data ("my leave").
const howTo = /^(how (do|to|can|does|should|would|is)|what (is|are|does|happens)|why|explain|where|can i|in what|i am new|tell me|difference|meaning|define)\b/
const personal = /\b(my|mine|i have|am i)\b/
const asAnswer = (topic) => topic && { lines: topic.answer, links: topic.links, chips: topic.followups }

// Replies to one message for the signed-in role: { lines, chips, links }. Live answers use read-only API calls.
export async function reply(raw, role) {
  const text = normalize(raw)
  const chips = starters[role]
  if (/^(hi|hello|hey|salam|assalam|aoa|good (morning|afternoon|evening))\b/.test(text)) {
    return { lines: ['Hello! I am **Exam Duties IQ**. Ask me how anything in EDAS works ("What is the complete flow?"), or ask about your live data.'], chips }
  }
  if (/\b(thanks|thank you|thx|jazak|shukria)/.test(text)) return { lines: ['You are welcome! Anything else about your exam duties?'], chips }

  const live = () => liveAnswer(text, role, raw.toLowerCase())
  const answer = howTo.test(text) && !personal.test(text)
    ? asAnswer(bestTopic(text, role)) ?? await live()
    : await live() ?? asAnswer(bestTopic(text, role))
  if (answer) return { links: [], ...answer, chips: answer.chips?.length ? answer.chips : chips }

  // A question about the other role's screens (e.g. faculty asking how to generate a roster): explain who does it.
  const elsewhere = bestTopic(text, role, true)
  if (elsewhere) {
    const who = role === 'Admin' ? 'faculty members' : 'admins'
    return { lines: [`That is done by **${who}**, so it is not in your menu. For reference:`, ...elsewhere.answer], chips }
  }

  const close = suggestions(text, role)
  if (close.length) return { lines: ['I am not sure I understood. Did you mean one of these?'], chips: close }
  return {
    lines: [`I am **Exam Duties IQ** and I help with EDAS: rosters, duties, leave, rooms and sessions. Try one of these${role === 'Admin' ? ', or name a faculty member or a date' : ''}:`],
    chips,
  }
}
