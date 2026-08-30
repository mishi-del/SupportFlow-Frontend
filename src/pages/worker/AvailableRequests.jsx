import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Inbox,
  CheckCircle,
  XCircle,
  Clock,
  Sparkles,
  User,
  ArrowRight,
  Loader2,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { workerApi } from '../../api/workerApi';
import { useSocket } from '../../context/SocketContext';
import { PriorityBadge, CategoryBadge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AvailableRequests = () => {
  const [availableTickets, setAvailableTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});
  const [error, setError] = useState('');
  const { socket } = useSocket();
  const navigate = useNavigate();

  const fetchAvailable = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await workerApi.getRequests({ view: 'available' });
      setAvailableTickets(res.tickets || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load available request queue'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailable();
  }, []);

  // Real-time socket listener for new tickets created or accepted by others
  useEffect(() => {
    if (!socket) return;

    const handleTicketCreated = (newTicket) => {
      setAvailableTickets((prev) => [newTicket, ...prev]);
    };

    const handleTicketClaimed = ({ ticketId }) => {
      setAvailableTickets((prev) => prev.filter((t) => t._id !== ticketId));
    };

    socket.on('ticket-created', handleTicketCreated);
    socket.on('ticket-accepted', handleTicketClaimed);
    socket.on('ticket-rejected', handleTicketClaimed);

    return () => {
      socket.off('ticket-created', handleTicketCreated);
      socket.off('ticket-accepted', handleTicketClaimed);
      socket.off('ticket-rejected', handleTicketClaimed);
    };
  }, [socket]);

  const handleAccept = async (ticketId) => {
    try {
      setActionLoading((prev) => ({ ...prev, [ticketId]: 'accept' }));
      const res = await workerApi.acceptRequest(ticketId);
      navigate(`/worker/requests/${ticketId}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to accept request');
      fetchAvailable();
    } finally {
      setActionLoading((prev) => ({ ...prev, [ticketId]: null }));
    }
  };

  const handleReject = async (ticketId) => {
    const confirmReject = window.confirm(
      'Are you sure you want to reject this request? Rejected requests cannot be reopened.'
    );
    if (!confirmReject) return;

    try {
      setActionLoading((prev) => ({ ...prev, [ticketId]: 'reject' }));
      await workerApi.rejectRequest(ticketId, 'Rejected during worker review pool');
      setAvailableTickets((prev) => prev.filter((t) => t._id !== ticketId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject request');
      fetchAvailable();
    } finally {
      setActionLoading((prev) => ({ ...prev, [ticketId]: null }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-primary-600 text-xs font-bold mb-1">
            <Inbox className="w-4 h-4" />
            <span>Open Customer Requests Pool</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Available Service Requests ({availableTickets.length})
          </h1>
          <p className="text-xs text-slate-500">
            Review incoming requests and claim tickets to begin direct communication with customers.
          </p>
        </div>

        <button
          onClick={fetchAvailable}
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors flex-shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Pool</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
          {error}
        </div>
      )}

      {/* Requests Grid */}
      {loading ? (
        <LoadingSpinner text="Fetching open customer requests..." />
      ) : availableTickets.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-3">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto ring-8 ring-emerald-50/50">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-800">
            Available Queue is Clear!
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            There are currently no unassigned customer requests waiting for worker acceptance.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {availableTickets.map((ticket) => {
            const isAccepting = actionLoading[ticket._id] === 'accept';
            const isRejecting = actionLoading[ticket._id] === 'reject';

            return (
              <div
                key={ticket._id}
                className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:border-primary-200 transition-all space-y-4"
              >
                {/* Top badges */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-extrabold text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded-md border border-primary-200">
                      {ticket.ticketNumber}
                    </span>
                    <PriorityBadge priority={ticket.priority} />
                    <CategoryBadge category={ticket.category} />
                  </div>
                  <div className="flex items-center space-x-1.5 text-slate-400 text-xs font-mono">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {new Date(ticket.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                {/* Subject & Description */}
                <div>
                  <h3 className="text-base font-bold text-slate-900 mb-1">
                    {ticket.subject}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {ticket.description}
                  </p>
                </div>

                {/* AI Triage Heuristics Banner */}
                {ticket.aiTriage && (
                  <div className="p-3.5 bg-purple-50/80 border border-purple-100 rounded-2xl flex items-start space-x-2.5 text-xs text-purple-900">
                    <Sparkles className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold text-purple-950">
                        AI Recommended Actions:
                      </p>
                      <ul className="list-disc list-inside text-[11px] text-purple-800 space-y-0.5">
                        {ticket.aiTriage.suggestedActions?.map((act, i) => (
                          <li key={i}>{act}</li>
                        )) || <li>Perform standard diagnostic review.</li>}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Customer Information & Action Buttons */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center space-x-2 text-xs text-slate-600">
                    <User className="w-4 h-4 text-slate-400" />
                    <span>Customer:</span>
                    <strong className="text-slate-800">
                      {ticket.customer?.name || 'Customer'}
                    </strong>
                    <span className="text-slate-400">({ticket.customer?.email})</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleReject(ticket._id)}
                      disabled={isRejecting || isAccepting}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 transition-colors flex items-center space-x-1"
                    >
                      {isRejecting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleAccept(ticket._id)}
                      disabled={isAccepting || isRejecting}
                      className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 transition-all shadow-sm shadow-primary-500/20 flex items-center space-x-1.5"
                    >
                      {isAccepting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Accept Request</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
