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
  BookOpen,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = () => {
  const { user } = useAuth();

  if (!user) return null;

  const linkClass = ({ isActive }) =>
    `flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-150 ${
      isActive
        ? 'bg-lime-400 text-[#091c14] shadow-md shadow-lime-400/20'
        : 'text-slate-300 hover:text-white hover:bg-[#1a4f38]/60'
    }`;

  return (
    <aside className="w-64 flex-shrink-0 hidden lg:block bg-[#0f281d] border-r border-[#1a4f38]/60 min-h-[calc(100vh-4rem)] p-4 text-white">
      <div className="space-y-6">
        {/* Navigation Group */}
        <div>
          <p className="px-3 text-[11px] font-extrabold uppercase tracking-wider text-lime-300/70 mb-2">
            Navigation Menu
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
                <NavLink to="/kb" className={linkClass}>
                  <BookOpen className="w-4 h-4" />
                  <span>Knowledge Base</span>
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
                <NavLink to="/kb" className={linkClass}>
                  <BookOpen className="w-4 h-4" />
                  <span>Knowledge Base</span>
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
                <NavLink to="/admin/audit-logs" className={linkClass}>
                  <ShieldAlert className="w-4 h-4" />
                  <span>Audit Logs</span>
                </NavLink>
                <NavLink to="/kb" className={linkClass}>
                  <BookOpen className="w-4 h-4" />
                  <span>Knowledge Base</span>
                </NavLink>
              </>
            )}
          </nav>
        </div>

        {/* SupportFlow SLA Card */}
        <div className="p-4 bg-[#143929] rounded-2xl border border-[#1f5940]/60 space-y-2 shadow-sm">
          <div className="flex items-center space-x-2 text-lime-300 text-xs font-bold">
            <FileText className="w-4 h-4 text-lime-400" />
            <span>Support SLA Targets</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Critical requests trigger an automated 15-minute SLA resolution workflow.
          </p>
        </div>
      </div>
    </aside>
  );
};
