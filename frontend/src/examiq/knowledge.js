// Exam Duties IQ how-to answers about EDAS itself (facts follow the back end's behaviour).
// question: the canonical wording (used for chips and exact matches); roles: who sees the topic; links: "open page" buttons.
// Answer lines: "- " = bullet, "1. " = numbered step, **text** = bold.
const ADMIN = ['Admin']
const FACULTY = ['Faculty']
const BOTH = ['Admin', 'Faculty']
const roster = { label: 'Open Roster', to: '/admin/roster' }
const leaveAdmin = { label: 'Leave requests', to: '/admin/leave' }

export const topics = [
  // ---------- Big picture ----------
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
    links: [{ label: 'Rooms', to: '/admin/rooms' }, { label: 'Exam Sessions', to: '/admin/sessions' }, roster],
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
    links: [{ label: 'My Duties', to: '/my-duties' }, { label: 'Leave', to: '/leave' }],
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
    links: [{ label: 'Faculty', to: '/admin/faculty' }, { label: 'Exam Sessions', to: '/admin/sessions' }],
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

  // ---------- Roster: generate, review, change, publish ----------
  {
    id: 'generate', roles: ADMIN, question: 'How do I generate the roster?',
    keywords: ['generate', 'create roster', 'make roster', 'make the roster', 'build roster', 'allocate', 'allocation', 'auto assign', 'assign duties', 'new draft', 'run roster'],
    answer: [
      'To generate the roster:',
      '1. Make sure sessions, room slots, faculty limits and unavailability are up to date.',
      '2. Open **Roster** and click **Generate draft** (or use Quick actions on the dashboard).',
      '3. Confirm. EDAS assigns faculty to every seat in a moment and shows a summary: duties assigned, vacancies and time taken.',
      '4. Review the draft, adjust if needed, then **Publish**.',
      'There is only **one draft** at a time: generating again replaces the current draft. Published versions are never changed by generating.',
    ],
    links: [roster],
    followups: ['How does the allocation decide who gets a duty?', 'How do I check a draft before publishing?', 'How do I publish?'],
  },
  {
    id: 'algorithm', roles: ADMIN, question: 'How does the allocation decide who gets a duty?',
    keywords: ['algorithm', 'decide', 'how does allocation', 'logic', 'who gets', 'how are duties assigned', 'fair', 'fairly', 'balance', 'priority', 'order'],
    answer: [
      'The allocator works like this:',
      '1. It handles the **hardest slots first**: those with the fewest people able to cover them.',
      '2. For each seat it only considers faculty who are **free** (not unavailable), have **no overlapping duty**, and are **below their maximum**.',
      '3. Among those it picks the person with the **fewest hours so far**, then the fewest duties, so the workload stays balanced.',
      '4. Seats nobody can fill become **vacancies**, recorded with the reason (unavailable, busy or at limit).',
      'Only faculty are assigned; admins never get duties.',
    ],
    links: [roster],
    followups: ['What is a vacancy?', 'How do I fix vacancies?', 'Who has the most duties?'],
  },
  {
    id: 'regenerate', roles: ADMIN, question: 'What happens if I generate again?',
    keywords: ['generate again', 'regenerate', 're-generate', 'run again', 'overwrite', 'replace the draft', 'lose changes', 'second draft'],
    answer: [
      'Generating again **replaces the current draft** with a fresh allocation, so manual swaps made in that draft are lost.',
      '- Published versions are never touched.',
      '- Regenerate after changing sessions, seats, faculty limits or unavailability so the draft reflects them.',
    ],
    links: [roster],
    followups: ['How do I generate the roster?', 'What are versions?'],
  },
  {
    id: 'review', roles: ADMIN, question: 'How do I check a draft before publishing?',
    keywords: ['check draft', 'review', 'verify', 'before publishing', 'check the roster', 'look at the roster', 'is it correct', 'validate'],
    answer: [
      'A quick review routine on **Roster**:',
      '1. **Schedule view**: red cards are rooms short of invigilators; each card shows assigned vs required.',
      '2. **Vacancies** tab: every short slot with the reason (unavailable, busy, at limit).',
      '3. **Workload** tab: duties and hours per person against their maximum.',
      '4. Use the **filters** (person, date, room) to spot-check individuals.',
      '5. Fix what you need, then **Publish**.',
    ],
    links: [roster],
    followups: ['How do I fix vacancies?', 'How do I replace someone?', 'How do I publish?'],
  },
  {
    id: 'views', roles: ADMIN, question: 'What are the Schedule and Table views?',
    keywords: ['schedule view', 'table view', 'view', 'cards', 'toggle', 'filter', 'filters', 'switch view', 'layout'],
    answer: [
      'The Roster tab has two layouts (EDAS remembers your choice):',
      '- **Schedule view**: grouped by date, then time, then room, as cards with assigned people and a progress bar. Supports drag and drop.',
      '- **Table view**: a compact list with a Replace button per row.',
      'Filters for **person, date and room** work in both; active filters show as chips you can remove, or press **Clear**.',
    ],
    links: [roster],
    followups: ['How do I replace someone?'],
  },
  {
    id: 'replace', roles: ADMIN, question: 'How do I replace someone?',
    keywords: ['replace', 'swap', 'change invigilator', 'reassign', 'substitute', 'drag', 'drop', 'move someone', 'change duty'],
    answer: [
      'Three ways on **Roster** (only the draft or the latest published version can be changed):',
      '1. **Schedule view**: click the person’s chip in a slot, search for the new person and click **Replace**.',
      '2. **Drag and drop**: drag a name from the People list onto the person in the slot.',
      '3. **Table view**: click **Replace** on the row.',
      'EDAS checks the rules before saving. If it refuses, the dialog shows why.',
    ],
    links: [roster],
    followups: ['Why was my replacement refused?', 'What happens when I change a published roster?'],
  },
  {
    id: 'refused', roles: ADMIN, question: 'Why was my replacement refused?',
    keywords: ['refused', 'replacement refused', 'replacement was refused', 'rejected replacement', 'not allowed', 'cannot replace', "can't replace", 'error when replacing', '422', 'overlap', 'clash'],
    answer: [
      'A replacement is refused when the new person:',
      '- already has a duty that **overlaps** that session,',
      '- is **unavailable** at that time (including approved leave), or',
      '- has reached their **maximum duties**.',
      'Older published versions are read-only too. Pick someone else, or raise their maximum on the Faculty page.',
    ],
    links: [{ label: 'Unavailability', to: '/admin/unavailability' }, { label: 'Faculty', to: '/admin/faculty' }],
    followups: ['Who has the least duties?', 'How do I replace someone?'],
  },
  {
    id: 'publish', roles: ADMIN, question: 'How do I publish?',
    keywords: ['publish', 'release', 'make visible', 'send to faculty', 'share roster', 'finalize', 'finalise', 'go live'],
    answer: [
      'To publish:',
      '1. On **Roster**, select the **Draft** in the version bar.',
      '2. Click **Publish**. The dialog warns you if seats are still vacant; you can publish anyway and fill them later.',
      '3. Confirm. The draft becomes a published version and faculty see their duties under **My Duties**.',
    ],
    links: [roster],
    followups: ['What happens when I change a published roster?', 'What are versions?'],
  },
  {
    id: 'after-publish', roles: ADMIN, question: 'What happens when I change a published roster?',
    keywords: ['change published', 'edit published', 'after publish', 'after publishing', 'modify published', 'update published', 'published roster change'],
    answer: [
      'Published rows are never edited in place:',
      '1. You replace someone in the **latest published** version.',
      '2. EDAS saves the change as a **new published version** (version number + 1).',
      '3. The faculty affected get a **live notification** and their My Duties page updates.',
      'Older versions stay as read-only history, and each change appears in the **Audit trail**.',
    ],
    links: [roster],
    followups: ['What are versions?', 'Where is the audit trail?'],
  },
  {
    id: 'versions', roles: ADMIN, question: 'What are versions?',
    keywords: ['version', 'versions', 'draft vs published', 'difference between draft', 'history', 'older', 'read only', 'read-only', 'version number'],
    answer: [
      'Every roster is a numbered **version**:',
      '- **Draft**: work in progress that only admins see. There is at most one draft.',
      '- **Published**: what faculty see. The newest published version is the live one.',
      '- **Older published** versions are read-only history.',
      'Switch versions with the selector at the top of **Roster**.',
    ],
    links: [roster],
    followups: ['Is the roster published?', 'What happens when I change a published roster?'],
  },
  {
    id: 'vacancy-help', roles: ADMIN, question: 'What is a vacancy?',
    keywords: ['what is a vacancy', 'vacancy mean', 'what are vacancies', 'meaning of vacancy', 'why vacanc', 'short of invigilators', 'not enough invigilators'],
    answer: [
      'A **vacancy** is an invigilator seat nobody could be assigned to. The Vacancies tab shows how many people were ruled out and why:',
      '- **Unavailable**: blocked at that time,',
      '- **Busy (overlap)**: already on another duty then,',
      '- **At duty limit**: already at their maximum.',
    ],
    links: [roster],
    followups: ['How do I fix vacancies?', 'How many vacancies?'],
  },
  {
    id: 'fix-vacancies', roles: ADMIN, question: 'How do I fix vacancies?',
    keywords: ['fix vacanc', 'fill vacanc', 'solve vacanc', 'remove vacanc', 'reduce vacanc', 'resolve vacanc', 'too many vacanc', 'fill the gap', 'not enough staff'],
    answer: [
      'Ways to fill vacancies, depending on the reason shown:',
      '1. **At duty limit** is high: raise some faculty members’ maximum duties.',
      '2. **Unavailable** is high: check whether all unavailability is still needed.',
      '3. Not enough people overall: **add faculty**.',
      '4. Or **reduce the seats** a room slot needs on Exam Sessions → Rooms.',
      'Then **generate again**. You can also publish with vacancies and fill them later.',
    ],
    links: [{ label: 'Faculty', to: '/admin/faculty' }, { label: 'Exam Sessions', to: '/admin/sessions' }, roster],
    followups: ['What happens if I generate again?', 'Who has the least duties?'],
  },
  {
    id: 'audit', roles: ADMIN, question: 'Where is the audit trail?',
    keywords: ['audit', 'who changed', 'log', 'changes made', 'trail', 'history of changes', 'track changes'],
    answer: ['Open **Roster**, pick a version and choose the **Audit trail** tab: a timeline of every change, who made it and when, including who replaced whom.'],
    links: [roster],
    followups: ['What are versions?'],
  },
  {
    id: 'export', roles: ADMIN, question: 'How do I export the roster?',
    keywords: ['export', 'csv', 'excel', 'download', 'print', 'spreadsheet', 'save roster'],
    answer: [
      'Click **Export CSV** on Roster (or in Quick actions on the dashboard). It downloads the selected version as a spreadsheet file (roster-v<number>.csv) that opens in Excel.',
    ],
    links: [roster],
    followups: ['How do I publish?'],
  },

  // ---------- Set-up data ----------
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
    links: [{ label: 'Rooms', to: '/admin/rooms' }, { label: 'Courses', to: '/admin/courses' }, { label: 'Faculty', to: '/admin/faculty' }],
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
    links: [{ label: 'Faculty', to: '/admin/faculty' }],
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
    links: [{ label: 'Rooms', to: '/admin/rooms' }, { label: 'Courses', to: '/admin/courses' }],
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
    links: [{ label: 'Exam Sessions', to: '/admin/sessions' }],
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
    links: [roster, { label: 'Exam Sessions', to: '/admin/sessions' }],
    followups: ['What happens if I generate again?', 'How do I fix vacancies?'],
  },
  {
    id: 'edit-session', roles: ADMIN, question: 'What happens if I edit a session after generating?',
    keywords: ['edit session', 'change session', 'change time', 'reschedule', 'move exam', 'after generating', 'changed data'],
    answer: [
      'The roster is not re-allocated automatically. After changing sessions, seats, faculty limits or unavailability, **generate a new draft** so the allocation takes the changes into account.',
      'If a published roster is affected, replace the people concerned or publish the new draft.',
    ],
    links: [{ label: 'Exam Sessions', to: '/admin/sessions' }, roster],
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
    links: [{ label: 'Faculty', to: '/admin/faculty' }],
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
    links: [{ label: 'Unavailability', to: '/admin/unavailability' }],
    followups: ['What is the leave flow?', 'Who is unavailable?'],
  },

  // ---------- Leave ----------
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
    links: [{ label: 'Leave', to: '/leave' }],
    followups: ['What is the status of my leave?', 'What is the leave flow?'],
  },
  {
    id: 'cancel-leave', roles: FACULTY, question: 'How do I cancel a leave request?',
    keywords: ['cancel leave', 'cancel request', 'withdraw', 'remove request', 'undo leave'],
    answer: ['On **Leave**, click **Cancel** next to the request and confirm. Only **pending** requests can be cancelled; ask the admin about decided ones.'],
    links: [{ label: 'Leave', to: '/leave' }],
    followups: ['What is the status of my leave?'],
  },
  {
    id: 'leave-rejected', roles: FACULTY, question: 'My leave was rejected. What now?',
    keywords: ['rejected', 'leave rejected', 'declined', 'not approved', 'denied'],
    answer: [
      'The admin’s **note** (if any) is shown next to the request on the Leave page and in the notification.',
      'Your duties stay as they are. You can send a new request with more detail, or talk to the admin.',
    ],
    links: [{ label: 'Leave', to: '/leave' }],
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
    links: [{ label: 'Leave', to: '/leave' }],
    followups: ['How do I request leave?'],
  },

  // ---------- Faculty duties ----------
  {
    id: 'my-duties-help', roles: FACULTY, question: 'Where do I see my duties?',
    keywords: ['where are my duties', 'see my duties', 'view duties', 'duty page', 'admit card', 'where do i see'],
    answer: [
      '**My Duties** shows your duties from the latest **published** roster:',
      '- Your **next duty** sits at the top like an admit card: course, date, time and room.',
      '- Totals show your duties and hours; switch between **Upcoming** and **Past**.',
    ],
    links: [{ label: 'My Duties', to: '/my-duties' }],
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
    links: [{ label: 'My Duties', to: '/my-duties' }],
    followups: ['How does EDAS work for me?'],
  },
  {
    id: 'duty-changed', roles: FACULTY, question: 'Why did my duties change?',
    keywords: ['changed', 'duties changed', 'duty changed', 'new duty', 'moved', 'updated duty', 'notification about duty'],
    answer: [
      'An admin replaced someone in the published roster, for example after approving leave. EDAS saved it as a new version and sent you a live notification.',
      'My Duties always shows the newest published version.',
    ],
    links: [{ label: 'My Duties', to: '/my-duties' }],
    followups: ['When is my next duty?'],
  },
  {
    id: 'invigilation', roles: FACULTY, question: 'What should I do on my duty day?',
    keywords: ['duty day', 'what to do', 'on the day', 'invigilate', 'invigilation', 'arrive', 'reporting time'],
    answer: [
      'Check **My Duties** the day before for the exact **room and time**, and arrive before the start time.',
      'Exam-hall rules come from your institution, so ask your exam office for the invigilation guidelines.',
    ],
    links: [{ label: 'My Duties', to: '/my-duties' }],
    followups: ['When is my next duty?'],
  },

  // ---------- Screens and app ----------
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
    links: [{ label: 'Dashboard', to: '/admin' }],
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

export const starters = {
  Admin: ['What is the complete flow?', 'How do I generate the roster?', 'How many vacancies?', 'Who has the most duties?'],
  Faculty: ['When is my next duty?', 'How does EDAS work for me?', 'How do I request leave?', 'What is the status of my leave?'],
}
