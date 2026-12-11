// Set-up data: faculty, rooms, courses, sessions, invigilator counts, deleting, max duties, unavailability.
import { ADMIN, roster } from './shared'
import { ROUTES } from '@/constants/routes'

export const setupTopics = [
  {
    id: 'setup', roles: ADMIN, question: 'In what order should I set up the data?',
    keywords: ['setup', 'set up', 'order', 'prepare data', 'add data', 'enter data', 'configure', 'what first'],
    answer: [
      'Recommended order:',
      '1. **Rooms**',
      '2. **Courses**',
      '3. **Faculty** (with maximum duties)',
      '4. **Exam sessions**, then each session’s **room slots**',
      '5. **Unavailability**',
      '6. **Generate** the roster',
    ],
    links: [{ label: 'Rooms', to: ROUTES.adminRooms }, { label: 'Courses', to: ROUTES.adminCourses }, { label: 'Faculty', to: ROUTES.adminFaculty }],
    followups: ['How do I add a faculty member?', 'How do I add an exam session?'],
  },
  {
    id: 'add-faculty', roles: ADMIN, question: 'How do I add a faculty member?',
    keywords: ['add faculty', 'add teacher', 'new faculty', 'new user', 'add user', 'add staff', 'create user', 'register', 'new teacher', 'password'],
    answer: [
      '1. Open **Faculty** and click **Add User**.',
      '2. Enter full name, email and a password (at least **10 characters with letters and numbers**), choose the role (**Faculty** or **Admin**) and the **maximum duties**.',
      '3. Click **Save**.',
      'To change a password later, edit the user and type a new one; leave it blank to keep the current password.',
    ],
    links: [{ label: 'Faculty', to: ROUTES.adminFaculty }],
    followups: ['What does maximum duties mean?', 'In what order should I set up the data?'],
  },
  {
    id: 'add-room-course', roles: ADMIN, question: 'How do I add rooms and courses?',
    keywords: ['add room', 'new room', 'create room', 'add course', 'new course', 'create course', 'rooms', 'courses'],
    answer: [
      '- **Rooms**: open Rooms → **Add Room** → name → Save. Names must be unique.',
      '- **Courses**: open Courses → **Add Course** → code and title → Save.',
      'Use the search box (press "/") and click column titles to sort.',
    ],
    links: [{ label: 'Rooms', to: ROUTES.adminRooms }, { label: 'Courses', to: ROUTES.adminCourses }],
    followups: ['How do I add an exam session?'],
  },
  {
    id: 'add-session', roles: ADMIN, question: 'How do I add an exam session?',
    keywords: ['add session', 'new session', 'create session', 'add exam', 'new exam', 'schedule exam', 'exam date', 'paper', 'room slot', 'add slot', 'seats', 'invigilators required', 'how many invigilators'],
    answer: [
      '1. Open **Exam Sessions** and click **Add Session**.',
      '2. Choose the course, date, start and end time (end must be after start), then **Save**.',
      '3. Click **Rooms** on that session and **Add Room slot** for each room, with the number of **invigilators required**.',
      'A room can be used once per session. These seats are what the roster fills.',
    ],
    links: [{ label: 'Exam Sessions', to: ROUTES.adminSessions }],
    followups: ['How do I generate the roster?', 'What happens if I edit a session after generating?'],
  },
  {
    id: 'change-required', roles: ADMIN, question: 'How do I change the number of invigilators in a room?',
    keywords: ['number of invigilators', 'change invigilators', 'invigilators in a room', 'more invigilators', 'fewer invigilators', 'seats in a room', 'room needs', 'required invigilators', 'invigilators required', 'change seats'],
    answer: [
      'Quickest way, from the roster:',
      '1. Open **Roster** (Schedule view) and click the room.',
      '2. In the side panel, use **Invigilators required** (− / +) and click **Save**.',
      '3. Click **Generate draft** in the panel so the roster uses the new number, then publish when ready.',
      'You can also do it on **Exam Sessions**: click **Rooms** on the session, then **Edit** on the room.',
    ],
    links: [roster, { label: 'Exam Sessions', to: ROUTES.adminSessions }],
    followups: ['What happens if I generate again?', 'How do I fix vacancies?'],
  },
  {
    id: 'edit-session', roles: ADMIN, question: 'What happens if I edit a session after generating?',
    keywords: ['edit session', 'change session', 'change time', 'reschedule', 'move exam', 'after generating', 'changed data'],
    answer: [
      'The roster is not re-allocated automatically. After changing sessions, seats, faculty limits or unavailability, **generate a new draft** so the allocation takes the changes into account.',
      'If a published roster is affected, replace the people concerned or publish the new draft.',
    ],
    links: [{ label: 'Exam Sessions', to: ROUTES.adminSessions }, roster],
    followups: ['What happens if I generate again?'],
  },
  {
    id: 'delete', roles: ADMIN, question: 'Why can’t I delete something?',
    keywords: ['delete', 'remove', "can't delete", 'cannot delete', 'conflict', '409', 'in use', 'conflicts with existing data'],
    answer: [
      'Every delete asks for confirmation first. EDAS refuses with "conflicts with existing data" when the record is still used, for example:',
      '- a **room** used by a session slot,',
      '- a **course** that has sessions,',
      '- a **person** with roster duties or leave.',
      'Remove or change what uses it first, then delete.',
    ],
    links: [],
    followups: ['In what order should I set up the data?'],
  },
  {
    id: 'max-duties', roles: ADMIN, question: 'What does maximum duties mean?',
    keywords: ['max', 'maximum', 'limit', 'duty limit', 'max duties', 'cap', 'how many duties can'],
    answer: [
      'Each faculty member has a **maximum number of duties**. The allocator never assigns more, and replacements above it are refused.',
      '- Change it on **Faculty** → Edit.',
      '- The dashboard chart shows each person’s maximum as an amber mark over their bar.',
    ],
    links: [{ label: 'Faculty', to: ROUTES.adminFaculty }],
    followups: ['Who has the most duties?', 'How do I fix vacancies?'],
  },
  {
    id: 'unavailability', roles: ADMIN, question: 'How does unavailability work?',
    keywords: ['unavailab', 'block time', 'not available', 'busy time', 'block someone', 'cannot invigilate'],
    answer: [
      '**Unavailability** blocks a person for a date and time range, so they are never assigned then.',
      '1. Open **Unavailability** → **Add Unavailability**.',
      '2. Pick the faculty member, date, and from/to times (a whole day is 00:00 to 23:59).',
      'Approving a leave request adds these entries automatically. Filter by person to see someone’s entries.',
    ],
    links: [{ label: 'Unavailability', to: ROUTES.adminUnavailability }],
    followups: ['What is the leave flow?', 'Who is unavailable?'],
  },
]
