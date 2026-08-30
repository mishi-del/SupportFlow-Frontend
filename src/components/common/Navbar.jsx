import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LifeBuoy,
  User,
  LogOut,
  ChevronDown,
  ShieldCheck,
  Wrench,
  UserCheck,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { NotificationDropdown } from '../notifications/NotificationDropdown';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleBadge = () => {
    if (!user) return null;
    switch (user.role) {
      case 'admin':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
            <ShieldCheck className="w-3 h-3 mr-1" /> Admin
          </span>
        );
      case 'worker':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-lime-400/20 text-lime-300 border border-lime-400/30">
            <Wrench className="w-3 h-3 mr-1" /> Worker
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <UserCheck className="w-3 h-3 mr-1" /> Customer
          </span>
        );
    }
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'worker') return '/worker/dashboard';
    return '/customer/dashboard';
  };

  return (
    <header className="sticky top-0 z-40 bg-[#123023] border-b border-[#1a4f38]/60 text-white backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center space-x-3">
            <Link to={getDashboardLink()} className="flex items-center space-x-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-lime-400 text-[#091c14] flex items-center justify-center font-extrabold shadow-md shadow-lime-400/20 group-hover:scale-105 transition-transform">
                <LifeBuoy className="w-5 h-5 text-[#091c14]" />
              </div>
              <div>
                <span className="font-extrabold text-lg text-white tracking-tight">
                  Support<span className="text-lime-400">Flow</span>
                </span>
                <span className="hidden sm:inline-block ml-2 text-[10px] font-bold uppercase tracking-wider text-lime-300/80 bg-[#1a4f38] px-2 py-0.5 rounded-full border border-lime-400/20">
                  v2.0
                </span>
              </div>
            </Link>
          </div>

          {/* Right Navigation Controls */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Knowledge Base Link */}
            <Link
              to="/kb"
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-200 hover:text-lime-300 hover:bg-[#1a4f38]/50 transition-all border border-transparent hover:border-lime-400/20"
            >
              <BookOpen className="w-4 h-4 text-lime-400" />
              <span className="hidden sm:inline">Knowledge Base</span>
            </Link>

            {/* Role Badge */}
            <div className="hidden sm:block">{getRoleBadge()}</div>

            {/* Notification Bell */}
            <NotificationDropdown />

            {/* User Profile Menu */}
            {user && (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-[#1a4f38]/60 transition-colors focus:outline-none border border-transparent hover:border-white/10"
                >
                  <div className="w-8 h-8 rounded-full bg-lime-400 text-[#091c14] font-extrabold flex items-center justify-center text-xs shadow-sm">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="hidden md:inline-block text-xs font-semibold text-slate-100 max-w-[120px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 py-1.5 z-50 overflow-hidden text-slate-900 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/70">
                      <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                      <div className="mt-1.5 sm:hidden">{getRoleBadge()}</div>
                    </div>

                    <div className="py-1">
                      {user.role === 'worker' && (
                        <Link
                          to="/worker/profile"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center space-x-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#123023]"
                        >
                          <User className="w-4 h-4 text-slate-400" />
                          <span>My Performance & Reviews</span>
                        </Link>
                      )}

                      <Link
                        to="/kb"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center space-x-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#123023]"
                      >
                        <BookOpen className="w-4 h-4 text-slate-400" />
                        <span>Knowledge Base</span>
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-2 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="w-4 h-4 text-rose-500" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
