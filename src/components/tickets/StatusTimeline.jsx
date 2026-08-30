import React from 'react';
import { CheckCircle2, Clock, PlayCircle, ShieldAlert, Check } from 'lucide-react';

export const StatusTimeline = ({ status, statusHistory = [] }) => {
  const steps = [
    { label: 'Pending', key: 'Pending' },
    { label: 'Accepted', key: 'Accepted' },
    { label: 'In Progress', key: 'In Progress' },
    { label: 'Resolved', key: 'Resolved' },
  ];

  const getStepStatus = (stepKey) => {
    if (status === 'Rejected') {
      if (stepKey === 'Pending') return 'complete';
      return 'inactive';
    }

    const order = ['New', 'Pending', 'Accepted', 'In Progress', 'Resolved'];
    const currentIndex = order.indexOf(status);
    const stepIndex = order.indexOf(stepKey);

    if (currentIndex >= stepIndex) return 'complete';
    return 'upcoming';
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-6">
      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
        Request Workflow Progress
      </h4>

      {/* Progress Step Bar */}
      {status === 'Rejected' ? (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center space-x-3 text-rose-700">
          <ShieldAlert className="w-5 h-5 flex-shrink-0" />
          <div className="text-xs">
            <span className="font-bold">Request Rejected:</span> This request was
            declined during triage and will not transition further.
          </div>
        </div>
      ) : (
        <div className="relative flex items-center justify-between">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-100 -translate-y-1/2 -z-0" />
          {steps.map((step, idx) => {
            const stepState = getStepStatus(step.key);
            const isComplete = stepState === 'complete';
            const isCurrent = step.key === status;

            return (
              <div
                key={step.key}
                className="relative z-10 flex flex-col items-center group"
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                    isCurrent
                      ? 'bg-primary-600 text-white ring-4 ring-primary-100 shadow-md shadow-primary-500/20'
                      : isComplete
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : 'bg-white border-2 border-slate-200 text-slate-400'
                  }`}
                >
                  {isComplete && !isCurrent ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </div>
                <span
                  className={`mt-2 text-xs font-semibold ${
                    isCurrent
                      ? 'text-primary-700'
                      : isComplete
                      ? 'text-slate-800'
                      : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Audit Log / History List */}
      {statusHistory.length > 0 && (
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <h5 className="text-xs font-bold text-slate-700">Status History Audit Trail</h5>
          <div className="space-y-2.5">
            {statusHistory.map((item, index) => (
              <div
                key={index}
                className="text-xs flex items-start justify-between bg-slate-50/70 p-2.5 rounded-xl border border-slate-100"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-800">{item.status}</span>
                    {item.changedBy?.name && (
                      <span className="text-[11px] text-slate-500">
                        by {item.changedBy.name} ({item.changedBy.role})
                      </span>
                    )}
                  </div>
                  {item.note && (
                    <p className="text-[11px] text-slate-600">{item.note}</p>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap ml-2">
                  {new Date(item.changedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
