// Leave: the request and approval flow for admins and faculty.
import { ADMIN, FACULTY, BOTH, roster, leaveAdmin } from './shared'
import { ROUTES } from '@/constants/routes'

export const leaveTopics = [
  {
    id: 'leave-flow', roles: BOTH, question: 'What is the leave flow?',
    keywords: ['leave flow', 'leave process', 'how does leave work', 'leave steps', 'leave procedure', 'leave workflow'],
    answer: [
      'How leave works from request to replacement:',
      '1. A faculty member requests leave on **Leave** (dates and an optional reason).',
      '2. Admins get a **live notification** and the sidebar badge counts it.',
      '3. The admin **approves** or **rejects** (optionally with a note); the faculty member is notified live.',
      '4. On approval, EDAS marks those days **unavailable** and lists any **duties the person already has** on them.',
      '5. The admin clicks **Go to roster** and replaces them; the people affected are notified.',
    ],
    links: [],
    followups: ['How do I approve leave?', 'How do I request leave?'],
  },
  {
    id: 'leave-admin', roles: ADMIN, question: 'How do I approve leave?',
    keywords: ['approve', 'reject', 'leave approval', 'review leave', 'decide leave', 'leave request', 'accept leave', 'deny leave'],
    answer: [
      '1. Open **Leave requests** (the badge shows how many are pending).',
      '2. On a card, click **Approve**, or **Reject** and add an optional note for the faculty member.',
      '3. If the approval clashes with existing duties, a dialog lists them; click **Go to roster** to replace the person.',
      'Approved and Rejected tabs keep the history.',
    ],
    links: [leaveAdmin],
    followups: ['What are affected duties?', 'Pending leave?'],
  },
  {
    id: 'affected', roles: ADMIN, question: 'What are affected duties?',
    keywords: ['affected duties', 'affected', 'clash with leave', 'duties during leave', 'go to roster'],
    answer: [
      'When you approve leave, **affected duties** are the duties that person already has on the leave days, in the draft and/or published roster.',
      '- **Go to roster** opens the right version filtered to that person.',
      '- Replace them there; if it is the published roster, a new version is created and the people affected are notified.',
    ],
    links: [roster],
    followups: ['How do I replace someone?'],
  },
  {
    id: 'leave-faculty', roles: FACULTY, question: 'How do I request leave?',
    keywords: ['request leave', 'apply leave', 'apply for leave', 'leave', 'time off', 'absent', 'holiday', 'sick', 'day off'],
    answer: [
      '1. Open **Leave**.',
      '2. Pick the **start and end date** (not in the past) and add an optional reason.',
      '3. Click **Send request**. The admin is notified straight away.',
      'Follow the status on the same page: Pending, Approved, or Rejected with a note. You can **cancel** while it is pending.',
    ],
    links: [{ label: 'Leave', to: ROUTES.leave }],
    followups: ['What is the status of my leave?', 'What is the leave flow?'],
  },
  {
    id: 'cancel-leave', roles: FACULTY, question: 'How do I cancel a leave request?',
    keywords: ['cancel leave', 'cancel request', 'withdraw', 'remove request', 'undo leave'],
    answer: ['On **Leave**, click **Cancel** next to the request and confirm. Only **pending** requests can be cancelled; ask the admin about decided ones.'],
    links: [{ label: 'Leave', to: ROUTES.leave }],
    followups: ['What is the status of my leave?'],
  },
  {
    id: 'leave-rejected', roles: FACULTY, question: 'My leave was rejected. What now?',
    keywords: ['rejected', 'leave rejected', 'declined', 'not approved', 'denied'],
    answer: [
      'The admin’s **note** (if any) is shown next to the request on the Leave page and in the notification.',
      'Your duties stay as they are. You can send a new request with more detail, or talk to the admin.',
    ],
    links: [{ label: 'Leave', to: ROUTES.leave }],
    followups: ['What is the status of my leave?', 'How do I request leave?'],
  },
  {
    id: 'swap-faculty', roles: FACULTY, question: 'I cannot attend a duty. What should I do?',
    keywords: ['cannot attend', "can't attend", 'change my duty', 'swap my duty', 'replace me', 'not available for duty', 'miss my duty'],
    answer: [
      'Faculty cannot edit the roster directly:',
      '1. Request leave for that day on **Leave**.',
      '2. When the admin approves it, they replace you on the duty.',
      '3. You get a notification and your duty disappears from My Duties.',
    ],
    links: [{ label: 'Leave', to: ROUTES.leave }],
    followups: ['How do I request leave?'],
  },
]
