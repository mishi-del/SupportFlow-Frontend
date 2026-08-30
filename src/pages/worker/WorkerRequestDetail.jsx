import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Clock,
  Sparkles,
  CheckCircle,
  PlayCircle,
  XCircle,
  AlertTriangle,
  Loader2,
  ShieldAlert,
  Paperclip,
  Flame,
} from 'lucide-react';
import { ticketApi } from '../../api/ticketApi';
import { workerApi } from '../../api/workerApi';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../../components/common/Badge';
import { StatusTimeline } from '../../components/tickets/StatusTimeline';
import { ChatSection } from '../../components/tickets/ChatSection';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const WorkerRequestDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [priorityUpdating, setPriorityUpdating] = useState(false);
  const [escalating, setEscalating] = useState(false);
  const [selectedPriority, setSelectedPriority] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const isMountedRef = useRef(true);

  const fetchTicketDetails = useCallback(async (silent = false) => {
    if (!id || !isMountedRef.current) return;
    try {
      if (!silent) setLoading(true);
      setError('');
      const res = await ticketApi.getTicketById(id);
      if (isMountedRef.current) {
        setTicket(res.ticket);
        setSelectedPriority(res.ticket.priority);
      }
    } catch (err) {
      if (isMountedRef.current && !silent) {
        setError(err.response?.data?.message || 'Failed to load request details');
      }
    } finally {
      if (isMountedRef.current && !silent) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchTicketDetails();

    // REST Polling: Update request status and notes every 5 seconds
    const intervalId = setInterval(() => {
      fetchTicketDetails(true);
    }, 5000);

    return () => {
      isMountedRef.current = false;
      clearInterval(intervalId);
    };
  }, [id, fetchTicketDetails]);

  // Progressive Status Handlers
  const handleTransition = async (nextStatus) => {
    try {
      setStatusUpdating(true);
      setError('');
      setSuccessMsg('');
      const res = await workerApi.updateStatus(id, nextStatus);
      setTicket(res.ticket);
      setSuccessMsg(`Status advanced to "${nextStatus}" successfully.`);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update request status');
    } finally {
      setStatusUpdating(false);
    }
  };

  // Priority Update Handler
  const handlePriorityChange = async (e) => {
    const newPriority = e.target.value;
    setSelectedPriority(newPriority);
    try {
      setPriorityUpdating(true);
      setError('');
      setSuccessMsg('');
      const res = await workerApi.updatePriority(id, newPriority);
      setTicket(res.ticket);
      setSuccessMsg(`Priority changed to "${newPriority}". Customer notified.`);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change request priority');
      setSelectedPriority(ticket?.priority || 'Medium');
    } finally {
      setPriorityUpdating(false);
    }
  };

  // Escalation Handler
  const handleEscalate = async () => {
    const reason = prompt('Please describe why this ticket requires urgent escalation:');
    if (reason === null) return;
    try {
      setEscalating(true);
      await ticketApi.escalateTicket(id, reason);
      setSuccessMsg('Ticket has been escalated to Administrator with Critical priority.');
      await fetchTicketDetails();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to escalate ticket');
    } finally {
      setEscalating(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading request details..." />;
  }

  if (error && !ticket) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-4">
        <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Access Restricted</h2>
        <p className="text-xs text-slate-500">{error}</p>
        <Link
          to="/worker/dashboard"
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-primary-600 text-white rounded-xl text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    );
  }

  const isResolved = ticket.status === 'Resolved';
  const isClosed = ticket.status === 'Closed';
  const isRejected = ticket.status === 'Rejected';
  const isFinalized = isResolved || isClosed || isRejected;

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
        <div className="flex items-start space-x-4">
          <Link
            to="/worker/dashboard"
            className="p-2.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors flex-shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="space-y-1.5">
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <span className="font-mono text-xs font-extrabold text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded-md border border-primary-200">
                {ticket.ticketNumber}
              </span>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              <CategoryBadge category={ticket.category} />
              {ticket.isEscalated && (
                <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-rose-600 text-white animate-pulse flex items-center space-x-1">
                  <Flame className="w-3 h-3" />
                  <span>ESCALATED</span>
                </span>
              )}
              {ticket.slaStatus && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    ticket.slaStatus === 'SLA Breached'
                      ? 'bg-rose-100 text-rose-700 border border-rose-200'
                      : ticket.slaStatus === 'SLA Met'
                      ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                      : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                  }`}
                >
                  ⏱️ {ticket.slaStatus}
                </span>
              )}
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
              {ticket.subject}
            </h1>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 flex-shrink-0 flex-wrap gap-y-2">
          {!ticket.isEscalated && !isFinalized && (
            <button
              onClick={handleEscalate}
              disabled={escalating}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-colors"
              title="Escalate to Senior Worker/Administrator"
            >
              <Flame className="w-4 h-4 text-rose-600" />
              <span>Escalate</span>
            </button>
          )}

          {ticket.status === 'Accepted' && (
            <button
              onClick={() => handleTransition('In Progress')}
              disabled={statusUpdating}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-indigo-500/20 transition-all"
            >
              {statusUpdating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <PlayCircle className="w-4 h-4" />
                  <span>Start Work (In Progress)</span>
                </>
              )}
            </button>
          )}

          {ticket.status === 'In Progress' && (
            <button
              onClick={() => handleTransition('Resolved')}
              disabled={statusUpdating}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all"
            >
              {statusUpdating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Mark Resolved</span>
                </>
              )}
            </button>
          )}

          {isFinalized && (
            <span className="px-4 py-2 bg-slate-100 text-slate-600 font-bold text-xs rounded-xl">
              Status Finalized ({ticket.status})
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-medium">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Description & Chat */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Problem Description Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Customer Problem Statement
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {ticket.description}
            </p>

            {/* Attachments if any */}
            {ticket.attachments && ticket.attachments.length > 0 && (
              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-600 mb-2 flex items-center space-x-1">
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>Customer Attachments</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {ticket.attachments.map((att, idx) => (
                    <a
                      key={idx}
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-primary-600 hover:bg-primary-50"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>{att.originalName}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Persistent REST Polled Chat */}
          <ChatSection
            ticketId={ticket._id}
            initialMessages={ticket.messages || []}
            isResolved={isFinalized}
          />
        </div>

        {/* Right 1 Col: Customer Info, Priority Control, Workflow Timeline, AI Heuristics */}
        <div className="space-y-6">
          {/* Customer Information Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Customer Profile
            </h4>
            <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-slate-800 text-white font-bold flex items-center justify-center text-xs">
                {ticket.customer?.name?.charAt(0).toUpperCase() || 'C'}
              </div>
              <div className="text-xs">
                <p className="font-bold text-slate-900">{ticket.customer?.name}</p>
                <p className="text-slate-500">{ticket.customer?.email}</p>
              </div>
            </div>
          </div>

          {/* Priority Management (Worker-Only) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Operational Priority
              </h4>
              {priorityUpdating && (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-primary-600" />
              )}
            </div>
            <p className="text-[11px] text-slate-500">
              Assigned workers control request operational priority. Changes notify the customer.
            </p>
            <select
              value={selectedPriority}
              onChange={handlePriorityChange}
              disabled={isFinalized || priorityUpdating}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 font-bold text-slate-800 disabled:opacity-60 transition-all"
            >
              <option value="Low">Low Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="High">High Priority</option>
              <option value="Urgent">Urgent Priority</option>
              <option value="Critical">Critical Priority</option>
            </select>
          </div>

          {/* Workflow Progress Timeline */}
          <StatusTimeline
            status={ticket.status}
            statusHistory={ticket.statusHistory || []}
          />

          {/* AI Triage Remediation Steps */}
          {ticket.aiTriage && (
            <div className="bg-gradient-to-br from-indigo-900 to-purple-900 text-white rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center space-x-2 text-indigo-200">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <h5 className="text-xs font-extrabold tracking-wide uppercase">
                  AI Recommended Steps
                </h5>
              </div>
              <ul className="list-disc list-inside text-xs text-indigo-100 space-y-1">
                {ticket.aiTriage.suggestedActions?.map((act, i) => (
                  <li key={i}>{act}</li>
                )) || <li>Follow standard incident resolution protocols.</li>}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
