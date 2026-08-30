import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  Wrench,
  Clock,
  CheckCircle,
  XCircle,
  Layers,
  Star,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getStats();
      setStats(res.stats || {});
    } catch (err) {
      console.error('Error fetching admin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return <LoadingSpinner text="Aggregating system statistics..." />;
  }

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-slate-900/10">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-purple-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Administrator Control Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            System Overview &amp; Statistics
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Review worker registrations, manage platform users, and monitor real-time support requests.
          </p>
        </div>
        <div className="flex items-center space-x-3 flex-shrink-0">
          <button
            onClick={fetchStats}
            className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Refresh Stats"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            to="/admin/workers"
            className="inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all"
          >
            <span>Worker Approvals ({stats?.pendingWorkerApplications || 0})</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Total Customers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Customers</span>
            <Users className="w-4 h-4" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{stats?.totalCustomers || 0}</p>
        </div>

        {/* Total Workers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-blue-600">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Workers</span>
            <Wrench className="w-4 h-4" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{stats?.totalWorkers || 0}</p>
        </div>

        {/* Pending Worker Applications */}
        <Link
          to="/admin/workers?status=pending"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1 hover:border-amber-400 transition-colors"
        >
          <div className="flex items-center justify-between text-amber-500">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Pending Workers</span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="text-3xl font-extrabold text-amber-600">
            {stats?.pendingWorkerApplications || 0}
          </p>
        </Link>

        {/* Approved Workers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-emerald-500">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Approved Workers</span>
            <CheckCircle className="w-4 h-4" />
          </div>
          <p className="text-3xl font-extrabold text-emerald-600">{stats?.approvedWorkers || 0}</p>
        </div>

        {/* Total Requests */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-indigo-500">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Requests</span>
            <Layers className="w-4 h-4" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{stats?.totalRequests || 0}</p>
        </div>

        {/* Resolved Requests */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-emerald-500">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Resolved</span>
            <CheckCircle className="w-4 h-4" />
          </div>
          <p className="text-3xl font-extrabold text-emerald-600">{stats?.resolvedRequests || 0}</p>
        </div>

        {/* Rejected Worker Applications */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-rose-500">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Rejected Applications</span>
            <XCircle className="w-4 h-4" />
          </div>
          <p className="text-3xl font-extrabold text-rose-600">
            {stats?.rejectedWorkerApplications || 0}
          </p>
        </div>

        {/* System Average Rating */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-amber-500">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Avg Satisfaction</span>
            <Star className="w-4 h-4 fill-amber-400" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">
            {stats?.systemAverageRating > 0 ? stats.systemAverageRating.toFixed(1) : '5.0'}
          </p>
        </div>
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/admin/workers"
          className="group bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-primary-200 transition-all space-y-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-primary-600 transition-colors">
              Worker Approvals Queue
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Review pending worker registrations and approve or reject access credentials.
            </p>
          </div>
        </Link>

        <Link
          to="/admin/users"
          className="group bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-primary-200 transition-all space-y-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-primary-600 transition-colors">
              User Management Directory
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Inspect all Customer and Worker accounts and toggle account status.
            </p>
          </div>
        </Link>

        <Link
          to="/admin/requests"
          className="group bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-primary-200 transition-all space-y-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-primary-600 transition-colors">
              All Platform Requests
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Global overview of all service tickets, AI triage metrics, and worker assignments.
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
};
