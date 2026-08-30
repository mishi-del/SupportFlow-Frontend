import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Clock,
  Sparkles,
  Star,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  ShieldAlert,
} from 'lucide-react';
import { ticketApi } from '../../api/ticketApi';
import { useSocket } from '../../context/SocketContext';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../../components/common/Badge';
import { StatusTimeline } from '../../components/tickets/StatusTimeline';
import { ChatSection } from '../../components/tickets/ChatSection';
import { ReviewModal } from '../../components/tickets/ReviewModal';
import { StarRating } from '../../components/common/StarRating';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const CustomerRequestDetail = () => {
  const { id } = useParams();
  const { socket } = useSocket();

  const [ticket, setTicket] = useState(null);
  const [existingReview, setExistingReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const fetchTicketDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await ticketApi.getTicketById(id);
      setTicket(res.ticket);

      if (res.ticket.status === 'Resolved' || res.ticket.hasReview) {
        try {
          const revRes = await ticketApi.getTicketReview(id);
          if (revRes.hasReview && revRes.review) {
            setExistingReview(revRes.review);
          }
        } catch (revErr) {
          console.warn('Could not fetch review:', revErr);
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load service request details'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicketDetails();
  }, [id]);

  // Real-time socket event updates for status/priority
  useEffect(() => {
    if (!socket) return;

    const handleStatusUpdated = (updatedData) => {
      if (updatedData.ticketId === id || updatedData._id === id) {
        fetchTicketDetails();
      }
    };

    const handlePriorityUpdated = ({ ticketId, priority }) => {
      if (ticketId === id) {
        setTicket((prev) => (prev ? { ...prev, priority } : prev));
      }
    };

    socket.on('ticket-accepted', handleStatusUpdated);
    socket.on('ticket-rejected', handleStatusUpdated);
    socket.on('ticket-status-updated', handleStatusUpdated);
    socket.on('ticket-priority-updated', handlePriorityUpdated);
    socket.on('ticket-resolved', handleStatusUpdated);

    return () => {
      socket.off('ticket-accepted', handleStatusUpdated);
      socket.off('ticket-rejected', handleStatusUpdated);
      socket.off('ticket-status-updated', handleStatusUpdated);
      socket.off('ticket-priority-updated', handlePriorityUpdated);
      socket.off('ticket-resolved', handleStatusUpdated);
    };
  }, [socket, id]);

  if (loading) {
    return <LoadingSpinner text="Loading request details..." />;
  }

  if (error || !ticket) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-4">
        <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Request Not Found</h2>
        <p className="text-xs text-slate-500">{error || 'Could not find the requested record.'}</p>
        <Link
          to="/customer/dashboard"
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-primary-600 text-white rounded-xl text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    );
  }

  const isResolved = ticket.status === 'Resolved';
  const hasReview = ticket.hasReview || !!existingReview;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
        <div className="flex items-start space-x-4">
          <Link
            to="/customer/dashboard"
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
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
              {ticket.subject}
            </h1>
          </div>
        </div>

        {/* Review Action Trigger Button */}
        {isResolved && !hasReview && (
          <button
            onClick={() => setIsReviewModalOpen(true)}
            className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-md shadow-amber-500/20 transition-all flex-shrink-0 animate-pulse"
          >
            <Star className="w-4 h-4 fill-white" />
            <span>Rate &amp; Review Service (5-Star)</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Description + Conversation */}
        <div className="lg:col-span-2 space-y-6">
          {/* Problem Description Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Problem Description
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {ticket.description}
            </p>
          </div>

          {/* Real-time Persistent Chat with Worker */}
          <ChatSection
            ticketId={ticket._id}
            initialMessages={ticket.messages || []}
            isResolved={isResolved}
          />
        </div>

        {/* Right 1 Column: Worker Info, Workflow Progress, AI Insights, Review Box */}
        <div className="space-y-6">
          {/* Assigned Worker Info Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Assigned Worker
            </h4>
            {ticket.assignedWorker ? (
              <div className="flex items-center space-x-3.5 p-3.5 bg-blue-50/60 border border-blue-100 rounded-2xl">
                <div className="w-11 h-11 rounded-xl bg-primary-600 text-white font-extrabold flex items-center justify-center text-sm shadow-sm">
                  {ticket.assignedWorker.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h5 className="text-sm font-bold text-slate-900">
                    {ticket.assignedWorker.name}
                  </h5>
                  <p className="text-[11px] text-slate-500">
                    {ticket.assignedWorker.email}
                  </p>
                  <span className="inline-flex items-center text-[10px] font-semibold text-emerald-600 mt-1">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Active Specialist
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl text-amber-800 text-xs space-y-1">
                <p className="font-bold">Awaiting Worker Assignment</p>
                <p className="text-[11px] text-amber-700">
                  This request is queued in the Available Requests pool for workers.
                </p>
              </div>
            )}
          </div>

          {/* 5-Star Review Display (if reviewed) */}
          {existingReview && (
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/80 rounded-2xl p-5 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Your Service Review
                </h5>
                <StarRating rating={existingReview.rating} size="sm" />
              </div>
              {existingReview.comment && (
                <p className="text-xs text-slate-700 italic bg-white/70 p-2.5 rounded-xl border border-amber-100">
                  "{existingReview.comment}"
                </p>
              )}
              <p className="text-[10px] text-amber-700">
                Submitted on {new Date(existingReview.createdAt).toLocaleDateString()}
              </p>
            </div>
          )}

          {/* Workflow Status Progress Timeline */}
          <StatusTimeline
            status={ticket.status}
            statusHistory={ticket.statusHistory || []}
          />

          {/* AI Triage Heuristic Insights Card */}
          {ticket.aiTriage && (
            <div className="bg-purple-900 text-white rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center space-x-2 text-purple-200">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <h5 className="text-xs font-extrabold tracking-wide uppercase">
                  AI Triage Metadata
                </h5>
              </div>
              <p className="text-xs text-purple-200 leading-relaxed">
                {ticket.aiTriage.summary || 'Triaged via deterministic heuristics.'}
              </p>
              <div className="pt-2 border-t border-purple-700/60 flex items-center justify-between text-xs">
                <span className="text-purple-300">Confidence:</span>
                <span className="font-mono font-bold text-emerald-300">
                  {Math.round((ticket.aiTriage.confidence || 0.85) * 100)}%
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 5-Star Review Submission Modal */}
      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        ticketId={ticket._id}
        ticketSubject={ticket.subject}
        workerName={ticket.assignedWorker?.name}
        onSuccess={fetchTicketDetails}
      />
    </div>
  );
};
