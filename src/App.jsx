import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import ServiceStatusBar from './components/ServiceStatusBar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboardPage from './pages/StudentDashboardPage';
import TakeExamPage from './pages/TakeExamPage';
import StudentResultsPage from './pages/StudentResultsPage';
import AdminExamsPage from './pages/AdminExamsPage';
import AdminExamDetailPage from './pages/AdminExamDetailPage';
import AdminSubmissionsPage from './pages/AdminSubmissionsPage';
import AdminUsersPage from './pages/AdminUsersPage';
import ProfilePage from './pages/ProfilePage';

function HomeRedirect() {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={isAdmin ? '/admin/exams' : '/dashboard'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <div className="app-frame">
            <ServiceStatusBar />
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route path="/dashboard" element={<StudentDashboardPage />} />
                  <Route path="/exam/:examId" element={<TakeExamPage />} />
                  <Route path="/results" element={<StudentResultsPage />} />
                  <Route path="/profile" element={<ProfilePage />} />

                  <Route element={<ProtectedRoute requiredRole="ADMIN" />}>
                    <Route path="/admin/exams" element={<AdminExamsPage />} />
                    <Route path="/admin/exams/:examId" element={<AdminExamDetailPage />} />
                    <Route path="/admin/submissions" element={<AdminSubmissionsPage />} />
                    <Route path="/admin/users" element={<AdminUsersPage />} />
                  </Route>
                </Route>
              </Route>

              <Route path="/" element={<HomeRedirect />} />
              <Route path="*" element={<HomeRedirect />} />
            </Routes>
          </div>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
