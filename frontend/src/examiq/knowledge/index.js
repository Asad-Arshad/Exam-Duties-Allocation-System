// Exam Duties IQ how-to answers about EDAS itself (facts follow the back end's behaviour).
// question: the canonical wording (used for chips and exact matches); roles: who sees the topic; links: "open page" buttons.
// Answer lines: "- " = bullet, "1. " = numbered step, **text** = bold.
// Topics are split by area into the files below; the order here is the order the matcher sees them.
import { basicsTopics } from './basics'
import { rosterTopics } from './roster'
import { setupTopics } from './setup'
import { leaveTopics } from './leave'
import { dutiesTopics } from './duties'
import { appTopics } from './app'

export const topics = [
  ...basicsTopics,
  ...rosterTopics,
  ...setupTopics,
  ...leaveTopics,
  ...dutiesTopics,
  ...appTopics,
]

export const starters = {
  Admin: ['What is the complete flow?', 'How do I generate the roster?', 'How many vacancies?', 'Who has the most duties?'],
  Faculty: ['When is my next duty?', 'How does EDAS work for me?', 'How do I request leave?', 'What is the status of my leave?'],
}
