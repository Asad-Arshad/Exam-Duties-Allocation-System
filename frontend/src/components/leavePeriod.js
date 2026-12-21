import { dmy } from '@/utils/time'

// "23/12/2026" for one day, "23/12/2026 to 25/12/2026" for several.
export const leavePeriod = (l) => (l.startDate === l.endDate ? dmy(l.startDate) : `${dmy(l.startDate)} to ${dmy(l.endDate)}`)
