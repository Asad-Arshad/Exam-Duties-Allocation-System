// Next exam sessions (today or later), soonest first, with course details and how many rooms/seats each uses.
export function upcomingExams(sessions, courses, slots, limit = 10) {
  const today = new Date().toLocaleDateString('en-CA')
  const courseById = Object.fromEntries(courses.map((c) => [c.id, c]))
  return sessions
    .filter((s) => s.date >= today)
    .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
    .slice(0, limit)
    .map((s) => {
      const own = slots.filter((x) => x.examSessionId === s.id)
      return { ...s, course: courseById[s.courseId], rooms: own.length, seats: own.reduce((sum, x) => sum + x.required, 0) }
    })
}
