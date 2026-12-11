// Every page address in one place. Links, redirects, menus, tours and Exam Duties IQ use these, so a page can be renamed here only.
// (API paths such as '/my-duties' or '/leave-requests' belong to the back end and are not listed.)
export const ROUTES = {
  home: '/',
  login: '/login',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  adminDashboard: '/admin',
  adminFaculty: '/admin/faculty',
  adminRooms: '/admin/rooms',
  adminCourses: '/admin/courses',
  adminSessions: '/admin/sessions',
  adminUnavailability: '/admin/unavailability',
  adminRoster: '/admin/roster',
  adminLeave: '/admin/leave',
  adminReminders: '/admin/reminders',
  myDuties: '/my-duties',
  leave: '/leave',
}

// The roster page opened on one version and filtered to one person.
export const rosterFor = (versionId, staffId) => `${ROUTES.adminRoster}?version=${versionId}&staffId=${staffId}`
