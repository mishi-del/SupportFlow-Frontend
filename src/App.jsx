import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider, useNotifications } from './context/NotificationContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Auth Pages
import { Login } from './pages/auth/Login';
import { Signup } from './pages/auth/Signup';
import { ForgotPassword } from './pages/auth/ForgotPassword';
import { VerifyOtp } from './pages/auth/VerifyOtp';
import { ResetPassword } from './pages/auth/ResetPassword';

// Customer Pages
import { CustomerDashboard } from './pages/customer/CustomerDashboard';
import { CreateRequest } from './pages/customer/CreateRequest';
import { CustomerRequestDetail } from './pages/customer/CustomerRequestDetail';

// Worker Pages
import { WorkerDashboard } from './pages/worker/WorkerDashboard';
import { AvailableRequests } from './pages/worker/AvailableRequests';
import { WorkerRequestDetail } from './pages/worker/WorkerRequestDetail';
import { WorkerProfile } from './pages/worker/WorkerProfile';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { WorkerRequests } from './pages/admin/WorkerRequests';
import { UserManagement } from './pages/admin/UserManagement';
import { AllRequests } from './pages/admin/AllRequests';
import { AdminAuditLogs } from './pages/admin/AdminAuditLogs';

// Knowledge Base Pages
import { KnowledgeBase } from './pages/kb/KnowledgeBase';
import { ArticleDetail } from './pages/kb/ArticleDetail';

import { NotFound } from './pages/NotFound';

// Layout wrapper for authenticated dashboard views
const AppLayout = ({ children }) => {
  const { toastMessage, setToastMessage } = useNotifications();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {/* Global Real-Time Polled Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-slate-700 animate-in slide-in-from-bottom-5 duration-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold text-primary-400">{toastMessage.title}</p>
              <p className="text-xs text-slate-300 mt-0.5">{toastMessage.message}</p>
            </div>
            <button
              onClick={() => setToastMessage(null)}
              className="text-slate-400 hover:text-white text-xs ml-2"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 flex">
        <Sidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};

// Root index redirector
const RootRedirect = () => {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'worker') return <Navigate to="/worker/dashboard" replace />;
  return <Navigate to="/customer/dashboard" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/verify-otp" element={<VerifyOtp />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Knowledge Base (Accessible to All Roles) */}
            <Route
              path="/kb"
              element={
                <AppLayout>
                  <KnowledgeBase />
                </AppLayout>
              }
            />
            <Route
              path="/kb/:slug"
              element={
                <AppLayout>
                  <ArticleDetail />
                </AppLayout>
              }
            />

            {/* Customer Protected Routes */}
            <Route
              path="/customer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <AppLayout>
                    <CustomerDashboard />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/requests/new"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <AppLayout>
                    <CreateRequest />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/requests/:id"
              element={
                <ProtectedRoute allowedRoles={['customer', 'admin']}>
                  <AppLayout>
                    <CustomerRequestDetail />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Worker Protected Routes */}
            <Route
              path="/worker/dashboard"
              element={
                <ProtectedRoute allowedRoles={['worker']}>
                  <AppLayout>
                    <WorkerDashboard />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker/requests/available"
              element={
                <ProtectedRoute allowedRoles={['worker']}>
                  <AppLayout>
                    <AvailableRequests />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker/requests/:id"
              element={
                <ProtectedRoute allowedRoles={['worker', 'admin']}>
                  <AppLayout>
                    <WorkerRequestDetail />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker/profile"
              element={
                <ProtectedRoute allowedRoles={['worker']}>
                  <AppLayout>
                    <WorkerProfile />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Admin Protected Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <AdminDashboard />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/workers"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <WorkerRequests />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <UserManagement />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/requests"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <AllRequests />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/audit-logs"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <AdminAuditLogs />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Root redirect */}
            <Route path="/" element={<RootRedirect />} />

            {/* 404 Catch All */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}
