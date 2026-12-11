// Faculty duties: seeing, understanding and preparing for your own duties.
import { FACULTY } from './shared'
import { ROUTES } from '@/constants/routes'

export const dutiesTopics = [
  {
    id: 'my-duties-help', roles: FACULTY, question: 'Where do I see my duties?',
    keywords: ['where are my duties', 'see my duties', 'view duties', 'duty page', 'admit card', 'where do i see'],
    answer: [
      '**My Duties** shows your duties from the latest **published** roster:',
      '- Your **next duty** sits at the top like an admit card: course, date, time and room.',
      '- Totals show your duties and hours; switch between **Upcoming** and **Past**.',
    ],
    links: [{ label: 'My Duties', to: ROUTES.myDuties }],
    followups: ['When is my next duty?', 'How many duties do I have?'],
  },
  {
    id: 'no-duties', roles: FACULTY, question: 'Why do I see no duties?',
    keywords: ['no duties', 'see no duties', 'empty', 'nothing', 'not showing', "don't see", 'dont see', 'missing duties', 'why no'],
    answer: [
      'Usually one of these:',
      '- The roster has **not been published** yet (drafts are only visible to admins).',
      '- You were not needed in this roster, or you were unavailable or on leave for the exams.',
      'Your duties appear automatically when the admin publishes. Ask your admin if you expected some.',
    ],
    links: [{ label: 'My Duties', to: ROUTES.myDuties }],
    followups: ['How does EDAS work for me?'],
  },
  {
    id: 'duty-changed', roles: FACULTY, question: 'Why did my duties change?',
    keywords: ['changed', 'duties changed', 'duty changed', 'new duty', 'moved', 'updated duty', 'notification about duty'],
    answer: [
      'An admin replaced someone in the published roster, for example after approving leave. EDAS saved it as a new version and sent you a live notification.',
      'My Duties always shows the newest published version.',
    ],
    links: [{ label: 'My Duties', to: ROUTES.myDuties }],
    followups: ['When is my next duty?'],
  },
  {
    id: 'invigilation', roles: FACULTY, question: 'What should I do on my duty day?',
    keywords: ['duty day', 'what to do', 'on the day', 'invigilate', 'invigilation', 'arrive', 'reporting time'],
    answer: [
      'Check **My Duties** the day before for the exact **room and time**, and arrive before the start time.',
      'Exam-hall rules come from your institution, so ask your exam office for the invigilation guidelines.',
    ],
    links: [{ label: 'My Duties', to: ROUTES.myDuties }],
    followups: ['When is my next duty?'],
  },
]
