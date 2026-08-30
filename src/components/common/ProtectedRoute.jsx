import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Clock, ShieldAlert, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { FullPageLoader } from './LoadingSpinner';

export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return <FullPageLoader text="Authenticating session..." />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Handle Worker pending/rejected states
  if (user.role === 'worker') {
    if (user.workerApprovalStatus === 'pending') {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-100 p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto ring-8 ring-amber-50/50">
              <Clock className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-extrabold text-slate-800">
                Application Pending Review
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Hello <strong>{user.name}</strong>, your Worker account is currently
                under review by our Administrator team. You will be able to access the
                Worker dashboard once approved.
              </p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-500">
              Status: <span className="font-bold text-amber-600 uppercase tracking-wide">Pending Approval</span>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors w-full"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      );
    }

    if (user.workerApprovalStatus === 'rejected') {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-100 p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto ring-8 ring-rose-50/50">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-extrabold text-slate-800">
                Application Rejected
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Your Worker registration was not approved by the Administrator team.
                Please contact support for further inquiries.
              </p>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors w-full"
            >
              <LogOut className="w-4 h-4" />
              <span>Back to Login</span>
            </button>
          </div>
        </div>
      );
    }
  }

  // Check role authorization
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'worker') return <Navigate to="/worker/dashboard" replace />;
    return <Navigate to="/customer/dashboard" replace />;
  }

  return children;
};
