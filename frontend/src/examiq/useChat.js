import { useEffect, useRef, useState } from 'react'
import { reply } from './engine'
import { starters } from './knowledge'

const welcome = (role) => ({
  id: crypto.randomUUID(),
  from: 'bot',
  lines: role === 'Admin'
    ? ['Hi, I am **Exam Duties IQ**. Ask me how anything in EDAS works, or about your live data: vacancies, workload, leave, who is on duty on a date, or a faculty member’s duties.']
    : ['Hi, I am **Exam Duties IQ**. Ask me about your next duty, your schedule, your leave requests, or how anything in EDAS works.'],
  links: [],
  chips: starters[role],
})

// Conversation state for the signed-in role; replies come from the local engine (help text + read-only API calls).
export default function useChat(role) {
  const [messages, setMessages] = useState(() => [welcome(role)])
  const [typing, setTyping] = useState(false)
  const turn = useRef(0)

  // A newer message or a reset makes any reply still being prepared obsolete.
  useEffect(() => () => { turn.current += 1 }, [])

  const send = async (text) => {
    const mine = ++turn.current
    setMessages((list) => [...list, { id: crypto.randomUUID(), from: 'me', lines: [text], links: [], chips: [] }])
    setTyping(true)
    const [answer] = await Promise.all([reply(text, role), new Promise((r) => setTimeout(r, 450))])
    if (mine !== turn.current) return
    setMessages((list) => [...list, { id: crypto.randomUUID(), from: 'bot', ...answer }])
    setTyping(false)
  }

  const reset = () => {
    turn.current += 1
    setTyping(false)
    setMessages([welcome(role)])
  }

  return { messages, typing, send, reset }
}
