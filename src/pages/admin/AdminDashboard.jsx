import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  ShieldAlert,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const isMountedRef = useRef(true);

  const fetchStats = useCallback(async (silent = false) => {
    if (!isMountedRef.current) return;
    try {
      if (!silent) setLoading(true);
      const res = await adminApi.getStats();
      if (isMountedRef.current) {
        setStats(res.stats || {});
      }
    } catch (err) {
      console.error('Error fetching admin stats:', err);
    } finally {
      if (isMountedRef.current && !silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    fetchStats();

    // REST Polling: Refresh admin dashboard every 15 seconds
    const intervalId = setInterval(() => {
      fetchStats(true);
    }, 15000);

    return () => {
      isMountedRef.current = false;
      clearInterval(intervalId);
    };
  }, [fetchStats]);

  if (loading) {
    return <LoadingSpinner text="Aggregating system statistics..." />;
  }

  return (
    <div className="space-y-8">
      {/* Banner (Forest Green + Electric Lime) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#123023] via-[#194632] to-[#123023] rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-[#1a4f38]/60">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2 text-lime-300 text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-lime-400" />
            <span>Administrator Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            System Overview &amp; Governance
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 max-w-xl leading-relaxed">
            Review worker registrations, manage user permissions, monitor active requests, and review immutable audit logs.
          </p>
        </div>
        <div className="flex items-center space-x-3 flex-shrink-0">
          <button
            onClick={() => fetchStats(false)}
            className="p-3 rounded-2xl bg-[#1a4f38]/80 hover:bg-[#1a4f38] text-white transition-colors border border-white/10"
            title="Refresh Stats"
          >
            <RefreshCw className="w-4 h-4 text-lime-400" />
          </button>
          <Link
            to="/admin/workers"
            className="inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-2xl bg-lime-400 hover:bg-lime-300 text-[#091c14] font-extrabold text-xs sm:text-sm shadow-lg shadow-lime-400/20 transition-all transform hover:-translate-y-0.5"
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Link
          to="/admin/workers"
          className="group bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-lime-400 transition-all space-y-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#123023] transition-colors">
              Worker Approvals
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Review and grant worker access.
            </p>
          </div>
        </Link>

        <Link
          to="/admin/users"
          className="group bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-lime-400 transition-all space-y-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#123023] transition-colors">
              User Directory
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Inspect user status &amp; roles.
            </p>
          </div>
        </Link>

        <Link
          to="/admin/requests"
          className="group bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-lime-400 transition-all space-y-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#123023] transition-colors">
              All Requests
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Global overview &amp; reassignments.
            </p>
          </div>
        </Link>

        <Link
          to="/admin/audit-logs"
          className="group bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-lime-400 transition-all space-y-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:scale-110 transition-transform">
            <ShieldAlert className="w-6 h-6 text-[#123023]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#123023] transition-colors">
              Audit Logs
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Security trail &amp; system actions.
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
};
