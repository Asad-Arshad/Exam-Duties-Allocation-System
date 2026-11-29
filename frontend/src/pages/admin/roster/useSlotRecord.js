import useGet from '../../../api/useGet'

// Finds the editable room slot ({ id, examSessionId, roomId, required }) behind a schedule slot.
// Roster rows carry names, not ids, so the course, session (date + start) and room are matched first.
export default function useSlotRecord(slot) {
  const sources = [useGet('/slots'), useGet('/sessions'), useGet('/courses'), useGet('/rooms')]
  const [slots, sessions, courses, rooms] = sources
  const reload = () => sources.forEach((s) => s.reload())
  const error = sources.find((s) => s.error)?.error
  if (error) return { error, reload }
  if (sources.some((s) => !s.data)) return { loading: true, reload }

  const course = courses.data.find((c) => c.code === slot.courseCode)
  const room = rooms.data.find((r) => r.name === slot.room)
  const session = sessions.data.find((s) => s.courseId === course?.id && s.date === slot.date && s.startTime === slot.startTime)
  const record = slots.data.find((x) => x.examSessionId === session?.id && x.roomId === room?.id)
  return { record, reload }
}
