import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MessageSquare, User, Sparkles, Star } from 'lucide-react';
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
      className="block group bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-primary-200 transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center space-x-2 flex-wrap gap-y-1">
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md font-mono">
            {ticket.ticketNumber || 'SF-REQ'}
          </span>
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
        </div>
        <div className="flex items-center space-x-1 text-slate-400 text-xs flex-shrink-0">
          <Clock className="w-3.5 h-3.5" />
          <span>{formatTime(ticket.createdAt)}</span>
        </div>
      </div>

      {/* Subject */}
      <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-primary-600 transition-colors line-clamp-1 mb-1.5">
        {ticket.subject}
      </h3>

      {/* Description Snippet */}
      <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
        {ticket.description}
      </p>

      {/* Footer Info */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
        <div className="flex items-center space-x-3">
          <CategoryBadge category={ticket.category || 'General'} />
          {ticket.aiTriage?.confidence && (
            <span
              className="hidden sm:inline-flex items-center space-x-1 text-[11px] text-purple-600 bg-purple-50 px-2 py-0.5 rounded"
              title={`AI Confidence: ${Math.round(ticket.aiTriage.confidence * 100)}%`}
            >
              <Sparkles className="w-3 h-3" />
              <span>AI Triaged</span>
            </span>
          )}
        </div>

        <div className="flex items-center space-x-3">
          {ticket.hasReview && (
            <span className="inline-flex items-center space-x-1 text-amber-500 font-semibold text-xs">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span>Reviewed</span>
            </span>
          )}
          {ticket.assignedWorker ? (
            <span className="inline-flex items-center space-x-1 font-medium text-slate-700">
              <User className="w-3.5 h-3.5 text-blue-500" />
              <span>{ticket.assignedWorker.name}</span>
            </span>
          ) : (
            <span className="text-amber-600 font-medium text-xs">
              Waiting for Worker
            </span>
          )}
          {ticket.messages && ticket.messages.length > 0 && (
            <span className="inline-flex items-center space-x-1 text-slate-400">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{ticket.messages.length}</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};
