import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Users,
  Building2,
  Briefcase,
  ClipboardList,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import API from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { formatDateIST } from '../../utils/formatters';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [pendingCompanies, setPendingCompanies] = useState([]);
  const [pendingRecruiters, setPendingRecruiters] = useState([]);
  const [approvedRecruiters, setApprovedRecruiters] = useState([]);
  const [rejectedRecruiters, setRejectedRecruiters] = useState([]);
  const [recruiterTab, setRecruiterTab] = useState('pending');
  const [recruiterActionId, setRecruiterActionId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const [analyticsRes, compRes, logsRes, pendingRecRes, approvedRecRes, rejectedRecRes] =
        await Promise.all([
          API.get('/admin/analytics'),
          API.get('/admin/companies?status=pending'),
          API.get('/admin/logs?limit=5'),
          API.get('/admin/recruiters/pending'),
          API.get('/admin/recruiters/approved'),
          API.get('/admin/recruiters/rejected'),
        ]);

      setAnalytics(analyticsRes.data.data);
      setPendingCompanies(compRes.data.companies || []);
      setRecentLogs(logsRes.data.logs || []);
      setPendingRecruiters(pendingRecRes.data.recruiters || []);
      setApprovedRecruiters(approvedRecRes.data.recruiters || []);
      setRejectedRecruiters(rejectedRecRes.data.recruiters || []);
    } catch (err) {
      console.error('Failed to load admin analytics', err);
      setErrorMsg(err.response?.data?.message || 'Failed to load admin dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleVerify = async (companyId, status) => {
    try {
      await API.patch(`/admin/companies/${companyId}/verify`, { status });
      fetchDashboardData();
    } catch (err) {
      console.error('Failed to verify company', err);
      setErrorMsg(err.response?.data?.message || 'Failed to update company verification.');
    }
  };

  const handleApproveRecruiter = async (recruiterId) => {
    try {
      setRecruiterActionId(recruiterId);
      setErrorMsg('');
      const res = await API.patch(`/admin/recruiters/${recruiterId}/approve`);
      setFeedbackMsg(res.data.message || 'Recruiter approved successfully.');
      setTimeout(() => setFeedbackMsg(''), 4000);
      await fetchDashboardData();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to approve recruiter.');
    } finally {
      setRecruiterActionId(null);
    }
  };

  const handleConfirmRejectRecruiter = async () => {
    if (!rejectTarget) return;
    try {
      setRecruiterActionId(rejectTarget._id);
      setErrorMsg('');
      const res = await API.patch(`/admin/recruiters/${rejectTarget._id}/reject`);
      setRejectTarget(null);
      setFeedbackMsg(res.data.message || 'Recruiter registration rejected.');
      setTimeout(() => setFeedbackMsg(''), 4000);
      await fetchDashboardData();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to reject recruiter.');
    } finally {
      setRecruiterActionId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <div className="w-8 h-8 border-4 border-[#20a7db] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { users, companies, jobs, applications } = analytics || {};

  const displayedRecruiters =
    recruiterTab === 'pending'
      ? pendingRecruiters
      : recruiterTab === 'approved'
      ? approvedRecruiters
      : rejectedRecruiters;

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-[#1c96c5] to-[#20a7db] rounded-2xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-[#cfecf7]/50">
        <div>
          <span className="text-[#cfecf7] font-bold text-xs uppercase tracking-wider">Administration Console</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">HireSphere Governance Hub</h1>
          <p className="text-white/90 text-xs sm:text-sm mt-0.5">
            Platform-wide recruiter approvals, user management, company verification, and system analytics.
          </p>
        </div>
      </div>

      {feedbackMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Total Users</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-slate-900">{users?.total || 0}</span>
            <Users className="w-5 h-5 text-[#20a7db]" />
          </div>
          <p className="text-[11px] text-slate-500">
            {users?.candidates || 0} Candidates • {users?.recruiters || 0} Recruiters
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Organizations</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-[#1c96c5]">{companies?.total || 0}</span>
            <Building2 className="w-5 h-5 text-[#62c1e5]" />
          </div>
          <p className="text-[11px] text-slate-500">
            {companies?.approved || 0} Verified • {companies?.pending || 0} Pending
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Active Jobs</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-[#1c96c5]">{jobs?.active || 0}</span>
            <Briefcase className="w-5 h-5 text-[#20a7db]" />
          </div>
          <p className="text-[11px] text-slate-500">{jobs?.total || 0} Total job listings</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Applications</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-emerald-600">{applications?.total || 0}</span>
            <ClipboardList className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-[11px] text-slate-500">{applications?.conversionRate || 0}% Selection rate</p>
        </div>
      </div>

      {/* Recruiter Approval Requests Section */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#20a7db]" />
              <span>Recruiter Approval Requests</span>
            </h3>
            <p className="text-xs text-slate-500">
              Review newly registered recruiters before granting dashboard and hiring access.
            </p>
          </div>

          {/* 3 Category Tabs */}
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
            {[
              { id: 'pending', label: 'Pending Requests', count: pendingRecruiters.length },
              { id: 'approved', label: 'Approved Recruiters', count: approvedRecruiters.length },
              { id: 'rejected', label: 'Rejected Recruiters', count: rejectedRecruiters.length },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setRecruiterTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  recruiterTab === tab.id
                    ? 'bg-[#20a7db] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    recruiterTab === tab.id ? 'bg-white/20 text-white' : 'bg-white text-slate-700'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {displayedRecruiters.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl">
            {recruiterTab === 'pending'
              ? 'No pending recruiter approval requests.'
              : recruiterTab === 'approved'
              ? 'No approved recruiters found.'
              : 'No rejected recruiter requests.'}
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="px-4 py-3">Recruiter Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Company Name</th>
                  <th className="px-4 py-3">Registration Date</th>
                  <th className="px-4 py-3">Approval Status</th>
                  {recruiterTab === 'pending' && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedRecruiters.map((rec) => {
                  const isBusy = recruiterActionId === rec._id;
                  return (
                    <tr key={rec._id} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3.5 font-bold text-slate-900">{rec.name}</td>
                      <td className="px-4 py-3.5 text-slate-600">{rec.email}</td>
                      <td className="px-4 py-3.5 font-semibold text-slate-700">
                        {rec.companyName || rec.companyId?.name || 'Not provided'}
                      </td>
                      <td className="px-4 py-3.5 text-slate-500">{formatDateIST(rec.createdAt)}</td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={rec.approvalStatus} />
                      </td>
                      {recruiterTab === 'pending' && (
                        <td className="px-4 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleApproveRecruiter(rec._id)}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition inline-flex items-center gap-1 disabled:opacity-50"
                            >
                              {isBusy ? (
                                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              )}
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setRejectTarget(rec)}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl transition inline-flex items-center gap-1 border border-rose-200 disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pending Company Verifications Queue */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#20a7db]" />
              <span>Pending Company Verification Queue</span>
            </h3>
            <p className="text-xs text-slate-500">Approve organizations to allow them to publish job openings.</p>
          </div>
          <Link
            to="/admin/companies"
            className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1"
          >
            <span>View All Companies</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {pendingCompanies.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl">
            No pending company verification requests. All registered companies are reviewed.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingCompanies.map((comp) => (
              <div key={comp._id} className="py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{comp.name}</h4>
                  <p className="text-slate-500">
                    Recruiter: {comp.recruiterId?.name} ({comp.recruiterId?.email}) • Industry: {comp.industry}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleVerify(comp._id, 'approved')}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    onClick={() => handleVerify(comp._id, 'rejected')}
                    className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl transition flex items-center gap-1 border border-rose-200"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Activity Logs Feed */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">Recent Platform Activity Audit</h3>
          <Link
            to="/admin/logs"
            className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1"
          >
            <span>View Audit Logs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {recentLogs.map((log) => (
            <div key={log._id} className="py-2.5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#20a7db]" />
                <div>
                  <span className="font-bold text-slate-800">{log.action}</span>
                  <span className="text-slate-500 ml-2">by {log.userId?.name || 'System User'}</span>
                </div>
              </div>
              <span className="text-[11px] text-slate-400">
                {formatDateIST(log.timestamp)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Reject Recruiter Confirmation Modal */}
      <Modal
        isOpen={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title="Confirm Recruiter Rejection"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-600 leading-relaxed">
            Are you sure you want to reject the recruiter registration request for{' '}
            <span className="font-bold text-slate-900">{rejectTarget?.name}</span> (
            <span className="font-medium text-slate-700">{rejectTarget?.email}</span>
            {rejectTarget?.companyName ? ` — ${rejectTarget.companyName}` : ''})?
          </p>
          <p className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
            Rejected recruiters will be blocked from signing in and accessing all recruiter features.
          </p>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={recruiterActionId === rejectTarget?._id}
              onClick={handleConfirmRejectRecruiter}
              className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-sm transition inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              {recruiterActionId === rejectTarget?._id && (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              )}
              <span>Confirm Reject</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
