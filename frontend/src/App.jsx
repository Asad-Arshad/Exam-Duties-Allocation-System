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
                <Route path="/login" element={<Login />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route element={<ProtectedRoute />}>
                  <Route element={<Layout />}>
                    <Route path="/" element={<Home />} />
                    <Route element={<ProtectedRoute role="Admin" />}>
                      <Route path="/admin" element={<Dashboard />} />
                      <Route path="/admin/faculty" element={<FacultyPage />} />
                      <Route path="/admin/rooms" element={<RoomsPage />} />
                      <Route path="/admin/courses" element={<CoursesPage />} />
                      <Route path="/admin/sessions" element={<SessionsPage />} />
                      <Route path="/admin/unavailability" element={<UnavailabilityPage />} />
                      <Route path="/admin/roster" element={<RosterPage />} />
                      <Route path="/admin/leave" element={<LeaveRequestsPage />} />
                      <Route path="/admin/reminders" element={<RemindersPage />} />
                    </Route>
                    <Route element={<ProtectedRoute role="Faculty" />}>
                      <Route path="/my-duties" element={<MyDuties />} />
                      <Route path="/leave" element={<LeavePage />} />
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
