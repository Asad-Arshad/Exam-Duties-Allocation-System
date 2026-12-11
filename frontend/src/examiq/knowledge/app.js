// Screens and app: navigation tips, account lockout, sign-out and theme.
import { ADMIN, BOTH } from './shared'
import { ROUTES } from '@/constants/routes'

export const appTopics = [
  {
    id: 'dashboard', roles: ADMIN, question: 'What does the dashboard show?',
    keywords: ['dashboard', 'home page', 'overview', 'seats filled', 'coverage', 'ring', 'stat', 'cards'],
    answer: [
      'The dashboard summarises everything:',
      '- **Greeting panel**: roster status, open seats, pending leave and the **seats filled** ring (assigned vs required seats in the latest roster).',
      '- **Stat cards**: faculty, rooms, courses, sessions, latest roster, vacancies, pending leave, slots.',
      '- **Workload chart**: duties per person with their maximum as an amber mark.',
      '- **Vacancies** list and **Quick actions** (generate, view roster, export, review leave).',
    ],
    links: [{ label: 'Dashboard', to: ROUTES.adminDashboard }],
    followups: ['How many vacancies?', 'Who has the most duties?'],
  },
  {
    id: 'notifications', roles: BOTH, question: 'How do live notifications work?',
    keywords: ['notification', 'notifications', 'live', 'real time', 'realtime', 'green dot', 'red dot', 'toast', 'not getting notified', 'connection'],
    answer: [
      'The dot next to **Live** in the top bar shows the real-time connection:',
      '- **Green**: connected; new leave, decisions and duty changes pop up instantly.',
      '- **Amber**: reconnecting. **Red**: offline; refresh the page or check that the server is running.',
    ],
    links: [],
    followups: ['What is the leave flow?'],
  },
  {
    id: 'tips', roles: BOTH, question: 'How do I use the page tours and shortcuts?',
    keywords: ['tour', 'tips', 'guide', 'tutorial', 'shortcut', 'keyboard', 'help button', 'question mark', 'search'],
    answer: [
      '- Press **Ctrl+K** (Cmd+K on a Mac) to search pages and actions from anywhere.',
      '- The **bell** in the top bar keeps every notification of this session.',
      '- Press **?** in the top bar to replay the current page’s tour.',
      '- On table pages press **"/"** to jump to the search box; click column titles to sort.',
      '- Hover the left rail to open the menu.',
      '- Drag me (the IQ button) anywhere, or focus me and use the arrow keys.',
    ],
    links: [],
    followups: ['What is the complete flow?'],
  },
  {
    id: 'locked', roles: BOTH, question: 'Why is my account locked?',
    keywords: ['locked', 'lockout', 'too many attempts', 'too many failed', 'cannot sign in', "can't sign in", 'cant login', 'blocked', 'try again in'],
    answer: [
      'For security, **5 wrong passwords in a row lock the account for 15 minutes**. Wait and try again with the correct password.',
      '- Too many sign-in attempts from one computer are also paused for a minute.',
      '- Forgot your password? Use **Forgot password?** on the sign-in page; a reset link valid for 30 minutes is emailed to you.',
      '- Changing a password signs that person out everywhere.',
    ],
    links: [],
    followups: ['How do I log out or change the theme?'],
  },
  {
    id: 'account', roles: BOTH, question: 'How do I log out or change the theme?',
    keywords: ['logout', 'log out', 'sign out', 'theme', 'dark mode', 'light mode', 'account', 'profile', 'change password', 'forgot password'],
    answer: [
      '- **Log out**: the arrow button next to your name at the bottom of the sidebar (open the menu first on a phone).',
      '- **Dark or light theme**: the moon or sun button in the top bar; EDAS remembers it.',
      '- **Forgot your password?** Use the **Forgot password?** link on the sign-in page to get a reset link by email.',
    ],
    links: [],
    followups: [],
  },
]
