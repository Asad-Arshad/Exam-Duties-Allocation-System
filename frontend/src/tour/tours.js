// Coach marks per route. A step targets data-tour names (first visible wins) or a CSS selector; no target = centred card.
import { ROUTES } from '@/constants/routes'

const shell = [
  { target: ['nav', 'menu'], title: 'Find your way around', body: 'Every section of EDAS lives here. On a phone, open it with the menu button.' },
  { target: ['search-all'], title: 'Search anything', body: 'Jump to any page or run an action from the keyboard: press Ctrl+K (Cmd+K on a Mac) anywhere.' },
  { target: ['bell'], title: 'Notification centre', body: 'Every result and live update of this session is kept here, so you never miss one. The red badge counts the unread ones.' },
  { target: ['help'], title: 'Tips whenever you need them', body: 'Press this button on any page to replay its tips.' },
  { target: ['live'], title: 'Live connection', body: 'Green means changes from other people (new leave, roster updates) reach you instantly as notifications.' },
  { target: ['theme'], title: 'Light or dark', body: 'Switch the theme here. EDAS remembers your choice.' },
]

const table = (noun) => [
  { target: ['page-actions'], title: `Add a ${noun}`, body: 'Opens a side panel with the form. Required fields are checked as you go.' },
  { target: ['search'], title: 'Search instantly', body: 'Type to filter the list. Tip: press "/" anywhere on the page to jump here.' },
  { target: ['table'], title: 'Sort, edit, delete', body: 'Click a column title to sort. Each row has Edit and Delete; deleting always asks first.' },
]

const tours = {
  'exam-iq': {
    title: 'Exam Duties IQ',
    steps: [
      { target: ['iq-panel'], title: 'Meet Exam Duties IQ', body: 'Your EDAS assistant. Ask how any screen works, or ask about your live data: duties, rosters, vacancies and leave. No setup needed.' },
      { target: ['iq-chips'], title: 'Tap a suggestion', body: 'Popular questions for your role. After each answer you get related follow-ups, and answers can include buttons that open the right page.' },
      { target: ['iq-input'], title: 'Ask in your own words', body: 'Admins can try "who is on duty on 2030-03-04" or "what are Ali Raza’s duties". Faculty can ask "when is my next duty" or "how do I request leave".' },
      { target: ['iq-tour'], title: 'Replay this tour', body: 'Open these tips again any time. The arrow next to it starts a fresh chat.' },
      { target: ['iq-launcher'], title: 'Drag me anywhere', body: 'Hold and drag this button to any spot on the screen, or focus it and use the arrow keys. EDAS remembers where you leave it.' },
    ],
  },
  [ROUTES.login]: {
    title: 'Welcome',
    steps: [
      { title: 'Welcome to EDAS', body: 'The Exam Duties Allocation System plans invigilation for every exam and keeps staff informed. Here is a 20-second tour.' },
      { target: ['login-form'], title: 'Sign in', body: 'Use your university email and password. Admins land on the dashboard, faculty on their duties.' },
    ],
  },
  [ROUTES.adminDashboard]: {
    title: 'Dashboard',
    steps: [
      { title: 'Welcome aboard', body: 'This short tour shows where everything is. Use the arrow keys or the buttons, and press Esc to skip.' },
      { target: ['hero'], title: 'Your day at a glance', body: 'A one-line summary of the latest roster and pending leave, plus how many invigilator seats are filled.' },
      { target: ['stats'], title: 'Key numbers', body: 'Faculty, rooms, courses, sessions, vacancies and pending leave, always up to date.' },
      { target: ['upcoming'], title: 'Upcoming exams', body: 'The next exam sessions with their rooms and seats. Scroll with the arrows; click one to open Exam Sessions.' },
      { target: ['workload'], title: 'Who is doing what', body: 'Duties per person in the latest roster. The amber line on each bar is that person’s maximum. Click a bar to see that person’s duties.' },
      { target: ['vacancies'], title: 'Gaps to fill', body: 'Rooms still short of invigilators. Fix them on the Roster page.' },
      { target: ['quick-actions'], title: 'Shortcuts', body: 'Generate a draft, open the roster, export it as CSV or review leave in one click.' },
      ...shell,
    ],
  },
  [ROUTES.adminFaculty]: { title: 'Faculty', steps: [{ target: ['page-title'], title: 'Your people', body: 'Everyone who can sign in. Faculty invigilate; each has a maximum number of duties.' }, ...table('person')] },
  [ROUTES.adminRooms]: { title: 'Rooms', steps: [{ target: ['page-title'], title: 'Exam rooms', body: 'Rooms that exam sessions can use. A room still in use cannot be deleted; EDAS tells you why.' }, ...table('room')] },
  [ROUTES.adminCourses]: { title: 'Courses', steps: [{ target: ['page-title'], title: 'Courses', body: 'Each course can have one or more exam sessions.' }, ...table('course')] },
  [ROUTES.adminSessions]: {
    title: 'Exam sessions',
    steps: [
      { target: ['page-title'], title: 'Exam sessions', body: 'One session is one paper at a date and time.' },
      ...table('session'),
      { target: ['rooms-button'], title: 'Rooms per session', body: 'Open a session’s rooms to set how many invigilators each room needs. These seats are what the roster fills.' },
    ],
  },
  [ROUTES.adminUnavailability]: {
    title: 'Unavailability',
    steps: [
      { target: ['page-title'], title: 'When people can’t invigilate', body: 'The allocator never assigns someone during these times. Approved leave adds entries here automatically.' },
      { target: ['filter'], title: 'Focus on one person', body: 'Show only one faculty member’s entries.' },
      ...table('time slot'),
    ],
  },
  [ROUTES.adminRoster]: {
    title: 'Roster',
    steps: [
      { target: ['page-title'], title: 'The roster', body: 'Where duties are generated, checked, adjusted and published to faculty.' },
      { target: ['page-actions'], title: 'Generate, publish, export', body: 'Generate creates a new draft automatically. Publish makes a draft visible to faculty. Export downloads a CSV.' },
      { target: ['versions'], title: 'Versions', body: 'Every draft and every change to a published roster is kept as a version. Older published versions are read-only.' },
      { target: ['roster-filters'], title: 'Filter', body: 'Narrow down by person, date or room. Active filters appear as chips you can remove.' },
      { target: ['view-toggle'], title: 'Two ways to look', body: 'Schedule shows rooms as cards by date and time; Table is a compact list.' },
      { target: ['day-nav'], title: 'Jump between days', body: 'Click a day to scroll to it; a red dot marks days with gaps. Click a day’s heading to collapse or expand it.' },
      { target: ['slot'], title: 'A room', body: 'Each dot is a seat: green means assigned, a dashed red square means still needed. Click a person to replace them, or click the room to open its panel and change how many invigilators it needs.' },
      { target: ['people'], title: 'Drag and drop', body: 'Drag a person onto someone in a room to swap them. The number next to each name is their duties in this version. EDAS checks every rule and explains if a swap is not allowed.' },
      { selector: '.nav-tabs', title: 'Reports', body: 'Workload per person, the full vacancy list and an audit trail of every change.' },
    ],
  },
  [ROUTES.adminLeave]: {
    title: 'Leave requests',
    steps: [
      { target: ['page-title'], title: 'Leave requests', body: 'Faculty ask for leave here. New requests arrive live, and the sidebar shows how many are waiting.' },
      { selector: '.nav-tabs', title: 'Pending, approved, rejected', body: 'Work through Pending; the other tabs keep the history.' },
      { target: ['leave-card'], title: 'Decide', body: 'Approve or reject (with an optional note). If an approval clashes with existing duties, EDAS lists them and takes you to the roster.' },
    ],
  },
  [ROUTES.myDuties]: {
    title: 'My duties',
    steps: [
      { title: 'Welcome to EDAS', body: 'Here you will find your invigilation duties and can request leave. A quick tour:' },
      { target: ['next-duty'], title: 'Your next duty', body: 'Your next duty, with date, time and room, like an admit card.' },
      { target: ['duty-stats'], title: 'Your workload', body: 'Total duties and hours in the published roster.' },
      { target: ['duty-toggle'], title: 'Upcoming and past', body: 'Switch between duties still to come and ones already done.' },
      ...shell,
    ],
  },
  [ROUTES.leave]: {
    title: 'Leave',
    steps: [
      { target: ['leave-form'], title: 'Request leave', body: 'Pick the dates and add an optional reason. Your admin is notified straight away.' },
      { target: ['leave-list'], title: 'Follow your requests', body: 'Status updates live when your admin decides. You can cancel a request while it is still pending.' },
    ],
  },
}

export default tours
