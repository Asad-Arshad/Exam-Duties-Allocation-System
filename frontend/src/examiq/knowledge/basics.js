// Big picture: what EDAS is, the overall flow, roles and first steps.
import { ADMIN, FACULTY, BOTH, roster } from './shared'
import { ROUTES } from '@/constants/routes'

export const basicsTopics = [
  {
    id: 'flow-admin', roles: ADMIN, question: 'What is the complete flow?',
    keywords: ['flow', 'workflow', 'process', 'steps', 'end to end', 'start to finish', 'how does edas work', 'how it works', 'how does it work', 'how the system works', 'whole system', 'overall', 'lifecycle', 'procedure', 'step by step'],
    answer: [
      'The complete EDAS flow for an exam period:',
      '1. **Set up data**: Rooms, Courses and Faculty (each with a maximum number of duties).',
      '2. **Create exam sessions**: one per paper, with date and time; open **Rooms** on each session to set how many invigilators every room needs.',
      '3. **Record unavailability** for anyone who cannot invigilate at certain times.',
      '4. **Generate a draft** on Roster: EDAS assigns faculty to every seat automatically.',
      '5. **Review the draft**: check the Schedule view, the Vacancies tab and the Workload tab.',
      '6. **Adjust** by replacing people (click, drag and drop, or Table view).',
      '7. **Publish**: faculty now see their duties under My Duties.',
      '8. **After publishing**: approve or reject leave; replacing someone in the published roster creates a new version and notifies the people affected live.',
    ],
    links: [{ label: 'Rooms', to: ROUTES.adminRooms }, { label: 'Exam Sessions', to: ROUTES.adminSessions }, roster],
    followups: ['How do I generate the roster?', 'How do I check a draft before publishing?', 'What is the leave flow?'],
  },
  {
    id: 'flow-faculty', roles: FACULTY, question: 'How does EDAS work for me?',
    keywords: ['flow', 'workflow', 'process', 'how does edas work', 'how it works', 'how does it work', 'work for me', 'what do i do', 'my role', 'steps', 'what can i do'],
    answer: [
      'As a faculty member:',
      '1. The admin sets up exams and generates a roster; you are assigned invigilation duties automatically, within your maximum.',
      '2. When the admin **publishes** it, your duties appear under **My Duties**, with your next duty at the top.',
      '3. If you cannot attend a day, **request leave** on the Leave page.',
      '4. The admin approves or rejects it; you are notified live. If approved, they replace you on any affected duty and your duties update by themselves.',
    ],
    links: [{ label: 'My Duties', to: ROUTES.myDuties }, { label: 'Leave', to: ROUTES.leave }],
    followups: ['When is my next duty?', 'How do I request leave?', 'Why do I see no duties?'],
  },
  {
    id: 'first-time', roles: ADMIN, question: 'I am new here. Where do I start?',
    keywords: ['new here', 'where do i start', 'where to start', 'getting started', 'first time', 'beginner', 'begin', 'start using', 'onboarding', 'set up the system'],
    answer: [
      'Welcome! A first-time checklist:',
      '1. Take the page tours: the **?** button in the top bar explains each screen.',
      '2. Check **Rooms**, **Courses** and **Faculty** are complete; set each person’s maximum duties.',
      '3. Add the **exam sessions** and their room slots (seats per room).',
      '4. Add **unavailability**, then **generate** the roster and review it.',
      '5. **Publish** when you are happy.',
      'Ask me "What is the complete flow?" for the full picture.',
    ],
    links: [{ label: 'Faculty', to: ROUTES.adminFaculty }, { label: 'Exam Sessions', to: ROUTES.adminSessions }],
    followups: ['What is the complete flow?', 'How do I add an exam session?'],
  },
  {
    id: 'about', roles: BOTH, question: 'What is EDAS?',
    keywords: ['what is edas', 'what does edas', 'about edas', 'what can you do', 'features', 'purpose', 'who are you', 'what are you'],
    answer: [
      '**EDAS** (Exam Duties Allocation System) decides who invigilates which exam room, fairly and automatically:',
      '- Admins set up rooms, courses, sessions and faculty, then generate, adjust and publish rosters.',
      '- Faculty see their duties and request leave.',
      '- Changes and decisions arrive live as notifications.',
      'I am **Exam Duties IQ**: I explain any screen and answer questions about your live data.',
    ],
    links: [],
    followups: ['What is the complete flow?', 'What can each role do?'],
  },
  {
    id: 'roles', roles: BOTH, question: 'What can each role do?',
    keywords: ['role', 'roles', 'permission', 'admin vs faculty', 'who can', 'access', 'difference between admin', 'can faculty'],
    answer: [
      'EDAS has two roles:',
      '- **Admin**: manages faculty, rooms, courses, sessions and unavailability; generates, edits and publishes rosters; reviews leave.',
      '- **Faculty**: sees their own published duties and requests or cancels leave. Faculty are the only people the allocator assigns to duties.',
      'Roles are set on the Faculty page by an admin.',
    ],
    links: [],
    followups: ['What is the complete flow?'],
  },
]
