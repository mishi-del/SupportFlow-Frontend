import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  UserCheck,
  CheckCircle,
  XCircle,
  Clock,
  Mail,
  Calendar,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const WorkerRequests = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || 'all';

  const [workers, setWorkers] = useState([]);
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const isMountedRef = useRef(true);

  const fetchWorkerRequests = useCallback(async (silent = false) => {
    if (!isMountedRef.current) return;
    try {
      if (!silent) setLoading(true);
      setError('');
      if (statusFilter === 'pending' || statusFilter === 'all') {
        const res = await adminApi.getPendingWorkers();
        if (isMountedRef.current) {
          setWorkers(res.workers || []);
        }
      } else {
        const res = await adminApi.getUsers({ role: 'worker' });
        if (isMountedRef.current) {
          const allWorkers = res.users || [];
          setWorkers(
            statusFilter === 'all'
              ? allWorkers
              : allWorkers.filter((w) => w.workerApprovalStatus === statusFilter)
          );
        }
      }
    } catch (err) {
      if (isMountedRef.current && !silent) {
        setError(err.response?.data?.message || 'Failed to load worker applications');
      }
    } finally {
      if (isMountedRef.current && !silent) setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchWorkerRequests();

    // REST Polling: Refresh worker approvals every 10 seconds
    const intervalId = setInterval(() => {
      fetchWorkerRequests(true);
    }, 10000);

    return () => {
      isMountedRef.current = false;
      clearInterval(intervalId);
    };
  }, [fetchWorkerRequests]);

  const handleApprove = async (workerId) => {
    try {
      setActionLoading((prev) => ({ ...prev, [workerId]: 'approve' }));
      const res = await adminApi.approveWorker(workerId);
      setFeedback(`Worker ${res.worker?.name || ''} has been approved.`);
      setTimeout(() => setFeedback(''), 4000);
      setWorkers((prev) =>
        prev.map((w) =>
          w._id === workerId ? { ...w, workerApprovalStatus: 'approved', isActive: true } : w
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to approve worker');
    } finally {
      setActionLoading((prev) => ({ ...prev, [workerId]: null }));
    }
  };

  const handleReject = async (workerId) => {
    const confirmReject = window.confirm(
      'Are you sure you want to reject this worker registration application?'
    );
    if (!confirmReject) return;

    try {
      setActionLoading((prev) => ({ ...prev, [workerId]: 'reject' }));
      const res = await adminApi.rejectWorker(workerId);
      setFeedback(`Worker application for ${res.worker?.name || ''} has been rejected.`);
      setTimeout(() => setFeedback(''), 4000);
      setWorkers((prev) =>
        prev.map((w) =>
          w._id === workerId ? { ...w, workerApprovalStatus: 'rejected', isActive: false } : w
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject worker');
    } finally {
      setActionLoading((prev) => ({ ...prev, [workerId]: null }));
    }
  };

  const filteredWorkers = workers.filter((w) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      w.name?.toLowerCase().includes(query) ||
      w.email?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-primary-600 text-xs font-bold mb-1">
            <UserCheck className="w-4 h-4" />
            <span>Worker Governance &amp; Registration Review</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Worker Registration Applications
          </h1>
          <p className="text-xs text-slate-500">
            Review worker credentials and grant or reject platform access.
          </p>
        </div>

        <button
          onClick={() => fetchWorkerRequests(false)}
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors flex-shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-medium">
          {feedback}
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
          {error}
        </div>
      )}

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { key: 'all', label: 'All Applications' },
            { key: 'pending', label: 'Pending Approval' },
            { key: 'approved', label: 'Approved' },
            { key: 'rejected', label: 'Rejected' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setStatusFilter(tab.key);
                setSearchParams({ status: tab.key });
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                statusFilter === tab.key
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search worker by name or email..."
            className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 w-full sm:w-64"
          />
        </div>
      </div>

      {/* Applications Table / Cards */}
      {loading ? (
        <LoadingSpinner text="Fetching worker applications..." />
      ) : filteredWorkers.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-2">
          <p className="text-sm font-bold text-slate-800">No worker applications found</p>
          <p className="text-xs text-slate-500">
            There are currently no worker registration requests in this view.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="divide-y divide-slate-100">
            {filteredWorkers.map((worker) => {
              const isApproving = actionLoading[worker._id] === 'approve';
              const isRejecting = actionLoading[worker._id] === 'reject';
              const isPending = worker.workerApprovalStatus === 'pending';
              const isApproved = worker.workerApprovalStatus === 'approved';
              const isRejected = worker.workerApprovalStatus === 'rejected';

              return (
                <div
                  key={worker._id}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 font-extrabold flex items-center justify-center text-base flex-shrink-0">
                      {worker.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 flex-wrap">
                        <h4 className="text-sm font-bold text-slate-900">
                          {worker.name}
                        </h4>
                        {isPending && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>Pending Review</span>
                          </span>
                        )}
                        {isApproved && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center space-x-1">
                            <CheckCircle className="w-3 h-3" />
                            <span>Approved Worker</span>
                          </span>
                        )}
                        {isRejected && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center space-x-1">
                            <XCircle className="w-3 h-3" />
                            <span>Rejected</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 flex items-center space-x-1">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span>{worker.email}</span>
                      </p>
                      <p className="text-[11px] text-slate-400 flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>
                          Applied on {new Date(worker.createdAt).toLocaleDateString()}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 self-end sm:self-center">
                    {isPending ? (
                      <>
                        <button
                          onClick={() => handleReject(worker._id)}
                          disabled={isRejecting || isApproving}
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
                          onClick={() => handleApprove(worker._id)}
                          disabled={isApproving || isRejecting}
                          className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-sm shadow-emerald-500/20 flex items-center space-x-1.5"
                        >
                          {isApproving ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <>
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>Approve Worker</span>
                            </>
                          )}
                        </button>
                      </>
                    ) : isApproved ? (
                      <button
                        onClick={() => handleReject(worker._id)}
                        disabled={isRejecting}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-slate-200 transition-colors"
                      >
                        Revoke Approval
                      </button>
                    ) : (
                      <button
                        onClick={() => handleApprove(worker._id)}
                        disabled={isApproving}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-emerald-600 hover:bg-emerald-50 border border-slate-200 transition-colors"
                      >
                        Re-Approve
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
