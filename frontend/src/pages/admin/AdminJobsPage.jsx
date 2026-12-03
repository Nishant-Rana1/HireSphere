import React, { useState, useEffect } from 'react';
import { Briefcase, CheckCircle2, XCircle, Search, Trash2 } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import API from '../../services/api';

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/jobs');
      setJobs(res.data.jobs || []);
    } catch (err) {
      console.error('Failed to load admin jobs', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleModerate = async (jobId, moderationStatus, status) => {
    try {
      await API.patch(`/admin/jobs/${jobId}/moderate`, { moderationStatus, status });
      fetchJobs();
    } catch (err) {
      console.error('Failed to moderate job', err);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">Platform Job Moderation</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Review job postings to prevent spam and enforce recruitment community standards.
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
                  <th className="px-6 py-3.5">Job Title & Company</th>
                  <th className="px-6 py-3.5">Recruiter</th>
                  <th className="px-6 py-3.5">Moderation</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Moderate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900 text-sm">{job.title}</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">
                        {job.companyId?.name} • {job.location} • {job.jobType}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">
                      {job.recruiterId?.name} ({job.recruiterId?.email})
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          job.moderationStatus === 'approved'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {job.moderationStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {job.moderationStatus !== 'approved' ? (
                          <button
                            onClick={() => handleModerate(job._id, 'approved', 'active')}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition shadow-sm"
                          >
                            Approve
                          </button>
                        ) : (
                          <button
                            onClick={() => handleModerate(job._id, 'rejected', 'closed')}
                            className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl transition border border-rose-200"
                          >
                            Remove / Hide
                          </button>
                        )}
                      </div>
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
