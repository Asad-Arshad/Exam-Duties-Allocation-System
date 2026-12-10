import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { homeFor, useAuth } from './auth/useAuth'
import ProtectedRoute from './auth/ProtectedRoute'
import Layout from './components/Layout'
import RealtimeProvider from './realtime/RealtimeProvider'
import ToastProvider from './components/ui/ToastProvider'
import NotFound from './pages/NotFound'
import TourProvider from './tour/TourProvider'
import Login from './pages/Login'
import ForgotPassword from './pages/reset/ForgotPassword'
import ResetPassword from './pages/reset/ResetPassword'
import Dashboard from './pages/admin/Dashboard'
import { CoursesPage, FacultyPage, RoomsPage } from './pages/admin/ResourcePages'
import SessionsPage from './pages/admin/SessionsPage'
import UnavailabilityPage from './pages/admin/UnavailabilityPage'
import RosterPage from './pages/admin/roster/RosterPage'
import LeaveRequestsPage from './pages/admin/leave/LeaveRequestsPage'
import RemindersPage from './pages/admin/reminders/RemindersPage'
import MyDuties from './pages/faculty/MyDuties'
import LeavePage from './pages/faculty/LeavePage'
import { ROUTES } from '@/constants/routes'

function Home() {
  const { user } = useAuth()
  return <Navigate to={homeFor(user)} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <RealtimeProvider>
          <BrowserRouter>
            <TourProvider>
              <Routes>
                <Route path={ROUTES.login} element={<Login />} />
                <Route path={ROUTES.forgotPassword} element={<ForgotPassword />} />
                <Route path={ROUTES.resetPassword} element={<ResetPassword />} />
                <Route element={<ProtectedRoute />}>
                  <Route element={<Layout />}>
                    <Route path={ROUTES.home} element={<Home />} />
                    <Route element={<ProtectedRoute role="Admin" />}>
                      <Route path={ROUTES.adminDashboard} element={<Dashboard />} />
                      <Route path={ROUTES.adminFaculty} element={<FacultyPage />} />
                      <Route path={ROUTES.adminRooms} element={<RoomsPage />} />
                      <Route path={ROUTES.adminCourses} element={<CoursesPage />} />
                      <Route path={ROUTES.adminSessions} element={<SessionsPage />} />
                      <Route path={ROUTES.adminUnavailability} element={<UnavailabilityPage />} />
                      <Route path={ROUTES.adminRoster} element={<RosterPage />} />
                      <Route path={ROUTES.adminLeave} element={<LeaveRequestsPage />} />
                      <Route path={ROUTES.adminReminders} element={<RemindersPage />} />
                    </Route>
                    <Route element={<ProtectedRoute role="Faculty" />}>
                      <Route path={ROUTES.myDuties} element={<MyDuties />} />
                      <Route path={ROUTES.leave} element={<LeavePage />} />
                    </Route>
                  </Route>
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </TourProvider>
          </BrowserRouter>
        </RealtimeProvider>
      </ToastProvider>
    </AuthProvider>
  )
}
