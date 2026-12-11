import { createContext, useContext } from 'react'
import { ROUTES } from '@/constants/routes'

export const AuthContext = createContext(null)

export const useAuth = () => useContext(AuthContext)

export const homeFor = (user) => (user?.role === 'Admin' ? ROUTES.adminDashboard : ROUTES.myDuties)
