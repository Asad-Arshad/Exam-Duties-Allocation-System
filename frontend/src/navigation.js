import { Bell, BookOpen, CalendarClock, CalendarOff, CalendarX2, ClipboardCheck, DoorOpen, LayoutDashboard, Plane, Table2, Users } from 'lucide-react'

export const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, section: 'Overview' },
  { to: '/admin/faculty', label: 'Faculty', icon: Users, section: 'Resources' },
  { to: '/admin/rooms', label: 'Rooms', icon: DoorOpen },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/sessions', label: 'Exam Sessions', icon: CalendarClock },
  { to: '/admin/unavailability', label: 'Unavailability', icon: CalendarX2 },
  { to: '/admin/roster', label: 'Roster', icon: Table2, section: 'Allocation' },
  { to: '/admin/leave', label: 'Leave requests', icon: Plane },
  { to: '/admin/reminders', label: 'Reminders', icon: Bell },
]

export const facultyLinks = [
  { to: '/my-duties', label: 'My Duties', icon: ClipboardCheck, section: 'My work' },
  { to: '/leave', label: 'Leave', icon: CalendarOff },
]

export const titleFor = (pathname) => [...adminLinks, ...facultyLinks].find((l) => l.to === pathname)?.label ?? 'EDAS'
