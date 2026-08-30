import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Inbox,
  UserCheck,
  Users,
  Layers,
  Star,
  FileText,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = () => {
  const { user } = useAuth();

  if (!user) return null;

  const linkClass = ({ isActive }) =>
    `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
      isActive
        ? 'bg-primary-600 text-white shadow-sm shadow-primary-500/20'
        : 'text-slate-600 hover:text-primary-600 hover:bg-slate-100/80'
    }`;

  return (
    <aside className="w-64 flex-shrink-0 hidden lg:block bg-white border-r border-slate-200/80 min-h-[calc(100vh-4rem)] p-4">
      <div className="space-y-6">
        {/* Navigation Group */}
        <div>
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Menu
          </p>
          <nav className="space-y-1">
            {/* Customer Links */}
            {user.role === 'customer' && (
              <>
                <NavLink to="/customer/dashboard" className={linkClass}>
                  <LayoutDashboard className="w-4 h-4" />
                  <span>My Dashboard</span>
                </NavLink>
                <NavLink to="/customer/requests/new" className={linkClass}>
                  <PlusCircle className="w-4 h-4" />
                  <span>Create Request</span>
                </NavLink>
              </>
            )}

            {/* Worker Links */}
            {user.role === 'worker' && (
              <>
                <NavLink to="/worker/dashboard" className={linkClass}>
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Worker Dashboard</span>
                </NavLink>
                <NavLink to="/worker/requests/available" className={linkClass}>
                  <Inbox className="w-4 h-4" />
                  <span>Available Requests</span>
                </NavLink>
                <NavLink to="/worker/profile" className={linkClass}>
                  <Star className="w-4 h-4" />
                  <span>My Reviews & Ratings</span>
                </NavLink>
              </>
            )}

            {/* Admin Links */}
            {user.role === 'admin' && (
              <>
                <NavLink to="/admin/dashboard" className={linkClass}>
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Admin Dashboard</span>
                </NavLink>
                <NavLink to="/admin/workers" className={linkClass}>
                  <UserCheck className="w-4 h-4" />
                  <span>Worker Approvals</span>
                </NavLink>
                <NavLink to="/admin/users" className={linkClass}>
                  <Users className="w-4 h-4" />
                  <span>User Directory</span>
                </NavLink>
                <NavLink to="/admin/requests" className={linkClass}>
                  <Layers className="w-4 h-4" />
                  <span>All System Requests</span>
                </NavLink>
              </>
            )}
          </nav>
        </div>

        {/* Quick Tips or Status card */}
        <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/60">
          <div className="flex items-center space-x-2 text-slate-800 text-xs font-bold mb-1">
            <FileText className="w-3.5 h-3.5 text-primary-600" />
            <span>SupportFlow Guide</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            {user.role === 'customer'
              ? 'Requests are triaged with instant deterministic AI priority assessment.'
              : user.role === 'worker'
              ? 'Operational priority and progressive one-way transitions can be updated from request details.'
              : 'Review pending applications and oversee platform statistics.'}
          </p>
        </div>
      </div>
    </aside>
  );
};
