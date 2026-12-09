import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { NotificationProvider } from './context/NotificationContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Layouts
import { PublicNavbar } from './components/layout/PublicNavbar';
import { PublicFooter } from './components/layout/PublicFooter';
import { AppLayout } from './components/layout/AppLayout';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';
import { AboutPage } from './pages/public/AboutPage';
import { HelpFAQPage } from './pages/public/HelpFAQPage';
import { LoginPage } from './pages/public/LoginPage';
import { TrackComplaintPage } from './pages/public/TrackComplaintPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Student Pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { MyComplaintsPage } from './pages/student/MyComplaintsPage';
import { NewComplaintPage } from './pages/student/NewComplaintPage';
import { ComplaintDetailsPage } from './pages/student/ComplaintDetailsPage';
import { StudentFeedbackPage } from './pages/student/StudentFeedbackPage';
import { StudentNotificationsPage } from './pages/student/StudentNotificationsPage';
import { StudentProfilePage } from './pages/student/StudentProfilePage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminComplaintsPage } from './pages/admin/AdminComplaintsPage';
import { AdminComplaintDetailsPage } from './pages/admin/AdminComplaintDetailsPage';
import { AssignmentQueuePage } from './pages/admin/AssignmentQueuePage';
import { StudentManagementPage } from './pages/admin/StudentManagementPage';
import { StaffManagementPage } from './pages/admin/StaffManagementPage';
import { CategoryManagementPage } from './pages/admin/CategoryManagementPage';
import { ReportsAnalyticsPage } from './pages/admin/ReportsAnalyticsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminProfilePage } from './pages/admin/AdminProfilePage';

// Staff Pages
import { StaffDashboard } from './pages/staff/StaffDashboard';
import { AssignedComplaintsPage } from './pages/staff/AssignedComplaintsPage';
import { StaffComplaintDetailsPage } from './pages/staff/StaffComplaintDetailsPage';
import { StaffHistoryPage } from './pages/staff/StaffHistoryPage';
import { StaffProfilePage } from './pages/staff/StaffProfilePage';

// Public Layout Wrapper
const PublicLayout: React.FC = () => (
  <div className="min-h-screen flex flex-col bg-slate-50">
    <PublicNavbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <PublicFooter />
  </div>
);

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <ToastProvider>
        <NotificationProvider>
          <Routes>
            {/* --- PUBLIC ROUTES --- */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/help" element={<HelpFAQPage />} />
              <Route path="/track/:code?" element={<TrackComplaintPage />} />
            </Route>

            {/* Standalone Login */}
            <Route path="/login" element={<LoginPage />} />

            {/* --- STUDENT ROUTES --- */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/student/dashboard" replace />} />
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="complaints" element={<MyComplaintsPage />} />
              <Route path="complaints/new" element={<NewComplaintPage />} />
              <Route path="complaints/:id" element={<ComplaintDetailsPage />} />
              <Route path="feedback" element={<StudentFeedbackPage />} />
              <Route path="notifications" element={<StudentNotificationsPage />} />
              <Route path="profile" element={<StudentProfilePage />} />
            </Route>

            {/* --- ADMIN ROUTES --- */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="complaints" element={<AdminComplaintsPage />} />
              <Route path="complaints/:id" element={<AdminComplaintDetailsPage />} />
              <Route path="assignments" element={<AssignmentQueuePage />} />
              <Route path="students" element={<StudentManagementPage />} />
              <Route path="staff" element={<StaffManagementPage />} />
              <Route path="categories" element={<CategoryManagementPage />} />
              <Route path="reports" element={<ReportsAnalyticsPage />} />
              <Route path="notifications" element={<StudentNotificationsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
              <Route path="profile" element={<AdminProfilePage />} />
            </Route>

            {/* --- STAFF ROUTES --- */}
            <Route
              path="/staff"
              element={
                <ProtectedRoute allowedRoles={['STAFF']}>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/staff/dashboard" replace />} />
              <Route path="dashboard" element={<StaffDashboard />} />
              <Route path="complaints" element={<AssignedComplaintsPage />} />
              <Route path="complaints/:id" element={<StaffComplaintDetailsPage />} />
              <Route path="history" element={<StaffHistoryPage />} />
              <Route path="notifications" element={<StudentNotificationsPage />} />
              <Route path="profile" element={<StaffProfilePage />} />
            </Route>

            {/* 404 Catch-all */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </NotificationProvider>
      </ToastProvider>
    </AuthProvider>
  );
};

export default App;
