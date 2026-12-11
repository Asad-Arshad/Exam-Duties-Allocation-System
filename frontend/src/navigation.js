import { Bell, BookOpen, CalendarClock, CalendarOff, CalendarX2, ClipboardCheck, DoorOpen, LayoutDashboard, Plane, Table2, Users } from 'lucide-react'
import { ROUTES } from '@/constants/routes'

export const adminLinks = [
  { to: ROUTES.adminDashboard, label: 'Dashboard', icon: LayoutDashboard, section: 'Overview' },
  { to: ROUTES.adminFaculty, label: 'Faculty', icon: Users, section: 'Resources' },
  { to: ROUTES.adminRooms, label: 'Rooms', icon: DoorOpen },
  { to: ROUTES.adminCourses, label: 'Courses', icon: BookOpen },
  { to: ROUTES.adminSessions, label: 'Exam Sessions', icon: CalendarClock },
  { to: ROUTES.adminUnavailability, label: 'Unavailability', icon: CalendarX2 },
  { to: ROUTES.adminRoster, label: 'Roster', icon: Table2, section: 'Allocation' },
  { to: ROUTES.adminLeave, label: 'Leave requests', icon: Plane },
  { to: ROUTES.adminReminders, label: 'Reminders', icon: Bell },
]

export const facultyLinks = [
  { to: ROUTES.myDuties, label: 'My Duties', icon: ClipboardCheck, section: 'My work' },
  { to: ROUTES.leave, label: 'Leave', icon: CalendarOff },
]

export const titleFor = (pathname) => [...adminLinks, ...facultyLinks].find((l) => l.to === pathname)?.label ?? 'EDAS'
