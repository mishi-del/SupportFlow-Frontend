import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Clock,
  CheckCircle2,
  PlayCircle,
  Layers,
  Search,
  Filter,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { ticketApi } from '../../api/ticketApi';
import { TicketCard } from '../../components/tickets/TicketCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const CustomerDashboard = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await ticketApi.getTickets({
        status: statusFilter,
        search: searchQuery,
      });
      setTickets(res.tickets || []);
    } catch (err) {
      console.error('Error fetching tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTickets();
  };

  // KPI Calculations
  const total = tickets.length;
  const pendingCount = tickets.filter((t) => t.status === 'Pending').length;
  const acceptedCount = tickets.filter((t) => t.status === 'Accepted').length;
  const inProgressCount = tickets.filter((t) => t.status === 'In Progress').length;
  const resolvedCount = tickets.filter((t) => t.status === 'Resolved').length;

  return (
    <div className="space-y-8">
      {/* Top Welcome & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-primary-900 to-primary-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-primary-900/10">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-primary-200 text-xs font-semibold">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Customer Service Hub</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            My Support &amp; Service Requests
          </h1>
          <p className="text-xs sm:text-sm text-primary-100 max-w-xl">
            Submit service requests, monitor worker assignment in real time, and rate completed resolutions.
          </p>
        </div>
        <Link
          to="/customer/requests/new"
          className="inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-white text-primary-900 font-bold text-xs sm:text-sm shadow-md hover:bg-primary-50 transition-all transform hover:-translate-y-0.5 flex-shrink-0"
        >
          <PlusCircle className="w-4 h-4 text-primary-600" />
          <span>New Service Request</span>
        </Link>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total</span>
            <Layers className="w-4 h-4" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">{total}</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-amber-500">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Pending</span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-600">{pendingCount}</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-blue-500">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Accepted</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-blue-600">{acceptedCount}</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-indigo-500">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">In Progress</span>
            <PlayCircle className="w-4 h-4" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-indigo-600">{inProgressCount}</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-2 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-emerald-500">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Resolved</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600">{resolvedCount}</p>
        </div>
      </div>

      {/* Controls & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        {/* Status Filters */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
          {['all', 'Pending', 'Accepted', 'In Progress', 'Resolved', 'Rejected'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status === 'all' ? 'All Requests' : status}
            </button>
          ))}
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex items-center space-x-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search requests..."
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <button
            type="submit"
            className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 text-xs font-semibold"
            title="Search"
          >
            <Filter className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={fetchTickets}
            className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 text-xs font-semibold"
            title="Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      {/* Ticket List */}
      <div>
        {loading ? (
          <LoadingSpinner text="Loading your requests..." />
        ) : tickets.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-4">
            <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
              <Layers className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-800">No requests found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {statusFilter !== 'all' || searchQuery
                  ? 'No requests match the selected filters. Try adjusting your query.'
                  : 'You have not submitted any service requests yet.'}
              </p>
            </div>
            <Link
              to="/customer/requests/new"
              className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-xl text-xs font-semibold hover:bg-primary-700 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Request Now</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tickets.map((ticket) => (
              <TicketCard
                key={ticket._id}
                ticket={ticket}
                detailBaseRoute="/customer/requests"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
