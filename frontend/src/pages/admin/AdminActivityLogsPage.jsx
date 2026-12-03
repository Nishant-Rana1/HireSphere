import React, { useState, useEffect } from 'react';
import { FileText, Clock, User, Shield } from 'lucide-react';
import API from '../../services/api';
import { formatDateIST } from '../../utils/formatters';

export default function AdminActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        const res = await API.get('/admin/logs?limit=100');
        setLogs(res.data.logs || []);
      } catch (err) {
        console.error('Failed to load logs', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">Platform Activity Audit Log</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Immutable audit record of all user, recruiter, and administrator actions.
        </p>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center bg-white rounded-2xl border border-slate-200">
          <div className="w-8 h-8 border-4 border-[#20a7db] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="px-6 py-3.5">Action</th>
                  <th className="px-6 py-3.5">Actor (User)</th>
                  <th className="px-6 py-3.5">Target Entity</th>
                  <th className="px-6 py-3.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-3.5">
                      <span className="font-bold text-slate-900 font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded border border-slate-200/60">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-700 font-semibold">
                      {log.userId?.name || 'System'} ({log.userId?.role || 'user'})
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="text-[#1c96c5] bg-[#cfecf7]/50 border border-[#a0d9ef] px-2 py-0.5 rounded font-bold text-[10px]">
                        {log.entityType || 'General'}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-400 text-[11px]">
                      {formatDateIST(log.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
