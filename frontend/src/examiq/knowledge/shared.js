// Values shared by the topic files: who sees a topic, and common "open page" links.
import { ROUTES } from '@/constants/routes'

export const ADMIN = ['Admin']
export const FACULTY = ['Faculty']
export const BOTH = ['Admin', 'Faculty']
export const roster = { label: 'Open Roster', to: ROUTES.adminRoster }
export const leaveAdmin = { label: 'Leave requests', to: ROUTES.adminLeave }
