import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Inbox,
  CheckCircle2,
  PlayCircle,
  AlertTriangle,
  Star,
  Layers,
  Wrench,
  Search,
  RefreshCw,
} from 'lucide-react';
import { workerApi } from '../../api/workerApi';
import { TicketCard } from '../../components/tickets/TicketCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const WorkerDashboard = () => {
  const [assignedTickets, setAssignedTickets] = useState([]);
  const [availableCount, setAvailableCount] = useState(0);
  const [reviewStats, setReviewStats] = useState({ averageRating: 0, totalReviews: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const isMountedRef = useRef(true);

  const fetchDashboardData = useCallback(async (silent = false) => {
    if (!isMountedRef.current) return;
    try {
      if (!silent) setLoading(true);
      // 1. Fetch assigned tickets
      const res = await workerApi.getRequests({
        status: statusFilter,
        search: searchQuery,
      });
      if (isMountedRef.current) {
        setAssignedTickets(res.tickets || []);
      }

      // 2. Fetch available requests count
      const availRes = await workerApi.getRequests({ view: 'available' });
      if (isMountedRef.current) {
        setAvailableCount(availRes.count || 0);
      }

      // 3. Fetch reviews & ratings
      const revRes = await workerApi.getReviews('me');
      if (isMountedRef.current) {
        setReviewStats(revRes.stats || { averageRating: 0, totalReviews: 0 });
      }
    } catch (err) {
      console.error('Error fetching worker dashboard:', err);
    } finally {
      if (isMountedRef.current && !silent) setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchDashboardData();

    // REST Polling: Refresh worker dashboard every 10 seconds
    const intervalId = setInterval(() => {
      fetchDashboardData(true);
    }, 10000);

    return () => {
      isMountedRef.current = false;
      clearInterval(intervalId);
    };
  }, [fetchDashboardData]);

  const acceptedCount = assignedTickets.filter((t) => t.status === 'Accepted').length;
  const inProgressCount = assignedTickets.filter((t) => t.status === 'In Progress').length;
  const resolvedCount = assignedTickets.filter((t) => t.status === 'Resolved').length;
  const urgentCount = assignedTickets.filter(
    (t) =>
      (t.priority === 'Critical' || t.priority === 'Urgent' || t.priority === 'High') &&
      t.status !== 'Resolved'
  ).length;

  return (
    <div className="space-y-8">
      {/* Worker Banner (Forest Green + Electric Lime CTA) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#123023] via-[#194632] to-[#123023] rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-[#1a4f38]/60">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2 text-lime-300 text-xs font-bold">
            <Wrench className="w-4 h-4 text-lime-400" />
            <span>Worker Operations Command</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Service Requests &amp; Queue Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 max-w-xl leading-relaxed">
            Accept new customer tickets from the available queue, update operational priorities, and resolve requests.
          </p>
        </div>
        <Link
          to="/worker/requests/available"
          className="inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-2xl bg-lime-400 hover:bg-lime-300 text-[#091c14] font-extrabold text-xs sm:text-sm shadow-lg shadow-lime-400/20 transition-all transform hover:-translate-y-0.5 flex-shrink-0"
        >
          <Inbox className="w-4 h-4" />
          <span>Available Pool ({availableCount})</span>
        </Link>
      </div>

      {/* Worker KPI Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 sm:gap-4">
        {/* Available pool */}
        <Link
          to="/worker/requests/available"
          className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1 hover:border-lime-400 transition-colors"
        >
          <div className="flex items-center justify-between text-lime-700">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Available</span>
            <Inbox className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-lime-700">{availableCount}</p>
        </Link>

        {/* Accepted */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-blue-600">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Accepted</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-blue-600">{acceptedCount}</p>
        </div>

        {/* In Progress */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-indigo-600">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">In Progress</span>
            <PlayCircle className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-indigo-600">{inProgressCount}</p>
        </div>

        {/* Urgent/High */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-rose-500">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">High / Critical</span>
            <AlertTriangle className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-rose-600">{urgentCount}</p>
        </div>

        {/* Resolved */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Resolved</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-600">{resolvedCount}</p>
        </div>

        {/* Avg Rating */}
        <Link
          to="/worker/profile"
          className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1 col-span-2 sm:col-span-1 hover:border-amber-300 transition-colors"
        >
          <div className="flex items-center justify-between text-amber-500">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Avg Rating</span>
            <Star className="w-4 h-4 fill-amber-400" />
          </div>
          <div className="flex items-baseline space-x-1">
            <p className="text-2xl font-extrabold text-slate-900">
              {reviewStats.averageRating > 0 ? reviewStats.averageRating.toFixed(1) : '5.0'}
            </p>
            <span className="text-[10px] text-slate-400">
              ({reviewStats.totalReviews} rev)
            </span>
          </div>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
          {['all', 'Accepted', 'In Progress', 'Resolved'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-[#123023] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status === 'all' ? 'All Assigned' : status}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assigned..."
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#123023]"
            />
          </div>
          <button
            type="button"
            onClick={() => fetchDashboardData(false)}
            className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 text-xs font-semibold"
            title="Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Ticket List */}
      <div>
        <h3 className="text-sm font-bold text-slate-800 mb-3">
          Assigned Requests ({assignedTickets.length})
        </h3>
        {loading ? (
          <LoadingSpinner text="Loading assigned requests..." />
        ) : assignedTickets.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-4">
            <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
              <Layers className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h4 className="text-base font-bold text-slate-800">No assigned requests</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                You have no active tickets in this filter. Check the Available Pool to accept open customer requests.
              </p>
            </div>
            <Link
              to="/worker/requests/available"
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-lime-400 hover:bg-lime-300 text-[#091c14] font-extrabold rounded-xl text-xs shadow-md shadow-lime-400/20 transition-colors"
            >
              <Inbox className="w-4 h-4" />
              <span>Browse Available Pool ({availableCount})</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignedTickets.map((ticket) => (
              <TicketCard
                key={ticket._id}
                ticket={ticket}
                detailBaseRoute="/worker/requests"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
