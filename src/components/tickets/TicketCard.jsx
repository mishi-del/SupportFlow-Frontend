import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MessageSquare, User, Sparkles, Star, Flame } from 'lucide-react';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../common/Badge';

export const TicketCard = ({ ticket, detailBaseRoute = '/customer/requests' }) => {
  const formatTime = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Link
      to={`${detailBaseRoute}/${ticket._id}`}
      className="block group bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-lime-400 transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center space-x-2 flex-wrap gap-y-1">
          <span className="text-xs font-mono font-extrabold text-[#123023] bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
            {ticket.ticketNumber || 'SF-REQ'}
          </span>
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
          {ticket.isEscalated && (
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-600 text-white flex items-center space-x-0.5">
              <Flame className="w-3 h-3" />
              <span>ESCALATED</span>
            </span>
          )}
        </div>
        <div className="flex items-center space-x-1 text-slate-400 text-xs flex-shrink-0">
          <Clock className="w-3.5 h-3.5" />
          <span>{formatTime(ticket.createdAt)}</span>
        </div>
      </div>

      {/* Subject */}
      <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#123023] transition-colors line-clamp-1 mb-1.5">
        {ticket.subject}
      </h3>

      {/* Description Snippet */}
      <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
        {ticket.description}
      </p>

      {/* Footer Info */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
        <div className="flex items-center space-x-2">
          <CategoryBadge category={ticket.category || 'General'} />
          {ticket.aiTriage?.confidence && (
            <span
              className="hidden sm:inline-flex items-center space-x-1 text-[11px] font-bold text-lime-900 bg-lime-100 px-2 py-0.5 rounded-md border border-lime-200"
              title={`AI Confidence: ${Math.round(ticket.aiTriage.confidence * 100)}%`}
            >
              <Sparkles className="w-3 h-3 text-lime-700" />
              <span>AI Triaged</span>
            </span>
          )}
        </div>

        <div className="flex items-center space-x-3">
          {ticket.hasReview && (
            <span className="inline-flex items-center space-x-1 text-amber-500 font-bold text-xs">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span>Reviewed</span>
            </span>
          )}
          {ticket.assignedWorker ? (
            <span className="inline-flex items-center space-x-1 font-semibold text-slate-700">
              <User className="w-3.5 h-3.5 text-blue-500" />
              <span>{ticket.assignedWorker.name}</span>
            </span>
          ) : (
            <span className="text-amber-600 font-bold text-xs">
              Waiting for Worker
            </span>
          )}
          {ticket.messages && ticket.messages.length > 0 && (
            <span className="inline-flex items-center space-x-1 text-slate-400 font-medium">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{ticket.messages.length}</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};
