import CrudPage from '@/components/CrudPage'
import { labelOf } from '@/components/useLookups'

// Field and column configs are module constants so lookups load only once per page.
const facultyFields = [
  { name: 'name', label: 'Full name', type: 'text', required: true, maxLength: 100 },
  { name: 'email', label: 'Email', type: 'email', required: true, maxLength: 200 },
  { name: 'password', label: 'Password', type: 'password', requiredOnCreate: true, maxLength: 128, placeholder: 'At least 10 characters with letters and numbers; blank keeps the current one' },
  { name: 'role', label: 'Role', type: 'select', required: true, options: [['Faculty', 'Faculty'], ['Admin', 'Admin']] },
  { name: 'maxDuties', label: 'Maximum duties', type: 'number', required: true, min: 0, max: 100 },
]
const facultyColumns = [
  { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'role', label: 'Role' }, { key: 'maxDuties', label: 'Max duties' },
]

const roomFields = [{ name: 'name', label: 'Room name', type: 'text', required: true, maxLength: 100 }]
const roomColumns = [{ key: 'name', label: 'Name' }]

const courseFields = [
  { name: 'code', label: 'Course code', type: 'text', required: true, maxLength: 20 },
  { name: 'title', label: 'Title', type: 'text', required: true, maxLength: 200 },
  // Optional: a teacher is never assigned to invigilate their own course's exam. Sent on every save so an edit keeps it.
  { name: 'teacherId', label: 'Teacher', type: 'select', numeric: true, source: { url: '/staff', where: (s) => s.role === 'Faculty', label: (s) => s.name } },
]
const courseColumns = [
  { key: 'code', label: 'Code' },
  { key: 'title', label: 'Title' },
  { label: 'Teacher', render: (c, lookups) => (c.teacherId ? labelOf(lookups.teacherId, c.teacherId) : '-') },
]

export const FacultyPage = () =>
  <CrudPage title="Faculty" subtitle="Invigilators and admins, with each person's duty limit." singular="User" endpoint="/staff" fields={facultyFields} columns={facultyColumns} />

export const RoomsPage = () =>
  <CrudPage title="Rooms" subtitle="Exam rooms that slots can use." singular="Room" endpoint="/rooms" fields={roomFields} columns={roomColumns} />

export const CoursesPage = () =>
  <CrudPage title="Courses" subtitle="Courses that have exam sessions." singular="Course" endpoint="/courses" fields={courseFields} columns={courseColumns} />
