import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ShieldAlert,
  Calendar,
  User,
  Filter,
  RefreshCw,
  Search,
  Activity,
  Layers,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AdminAuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 1 });
  const isMountedRef = useRef(true);

  const fetchLogs = useCallback(async (silent = false) => {
    if (!isMountedRef.current) return;
    try {
      if (!silent) setLoading(true);
      setError('');
      const res = await adminApi.getAuditLogs({
        action: actionFilter !== 'all' ? actionFilter : undefined,
        page,
        limit: 25,
      });
      if (isMountedRef.current) {
        setLogs(res.logs || []);
        if (res.pagination) {
          setPagination(res.pagination);
        }
      }
    } catch (err) {
      if (isMountedRef.current && !silent) {
        setError(err.response?.data?.message || 'Failed to load system audit logs');
      }
    } finally {
      if (isMountedRef.current && !silent) setLoading(false);
    }
  }, [actionFilter, page]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchLogs();

    // REST Polling: update audit logs periodically
    const intervalId = setInterval(() => {
      fetchLogs(true);
    }, 15000);

    return () => {
      isMountedRef.current = false;
      clearInterval(intervalId);
    };
  }, [fetchLogs]);

  const getActionBadgeColor = (action) => {
    if (action.includes('APPROVED') || action.includes('ACTIVATED')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (action.includes('REJECTED') || action.includes('DEACTIVATED') || action.includes('ESCALATED')) {
      return 'bg-rose-50 text-rose-700 border-rose-200';
    }
    if (action.includes('TICKET')) {
      return 'bg-blue-50 text-blue-700 border-blue-200';
    }
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-primary-600 text-xs font-bold mb-1">
            <ShieldAlert className="w-4 h-4" />
            <span>Security &amp; Administrative Governance</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            System Audit Trail &amp; Logs
          </h1>
          <p className="text-xs text-slate-500">
            Immutable record of authentication, worker approvals, ticket reassignments, and state overrides.
          </p>
        </div>

        <button
          onClick={() => fetchLogs(false)}
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors flex-shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
          {error}
        </div>
      )}

      {/* Logs Table */}
      {loading ? (
        <LoadingSpinner text="Loading audit records..." />
      ) : logs.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-2">
          <Activity className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-800">No audit events recorded yet</p>
          <p className="text-xs text-slate-500">System actions will automatically be indexed here.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="p-4 sm:px-6">Timestamp</th>
                  <th className="p-4 sm:px-6">Actor</th>
                  <th className="p-4 sm:px-6">Action</th>
                  <th className="p-4 sm:px-6">Target</th>
                  <th className="p-4 sm:px-6">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 sm:px-6 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="p-4 sm:px-6 whitespace-nowrap">
                      <div className="font-bold text-slate-800">{log.actor?.name || 'System'}</div>
                      <div className="text-[11px] text-slate-400">{log.actor?.email || log.actorRole}</div>
                    </td>
                    <td className="p-4 sm:px-6 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-md font-bold text-[10px] uppercase border ${getActionBadgeColor(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="p-4 sm:px-6 text-slate-700 font-medium">
                      {log.target || log.targetType || '—'}
                    </td>
                    <td className="p-4 sm:px-6 text-slate-400 font-mono text-[11px]">
                      {log.ipAddress || '127.0.0.1'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {pagination.pages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Page {pagination.page} of {pagination.pages} ({pagination.total} total logs)
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                  disabled={page >= pagination.pages}
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
