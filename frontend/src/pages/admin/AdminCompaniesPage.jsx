import React, { useState, useEffect } from 'react';
import { Building2, CheckCircle2, XCircle, Search, ExternalLink, ShieldCheck, AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import API from '../../services/api';

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [rejectingCompany, setRejectingCompany] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/admin/companies?status=${statusFilter}`);
      setCompanies(res.data.companies || []);
    } catch (err) {
      console.error('Failed to load companies', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [statusFilter]);

  const handleApprove = async (companyId) => {
    try {
      await API.patch(`/admin/companies/${companyId}/verify`, { status: 'approved' });
      fetchCompanies();
    } catch (err) {
      console.error('Failed to approve company', err);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectingCompany) return;

    try {
      setActionLoading(true);
      await API.patch(`/admin/companies/${rejectingCompany._id}/verify`, {
        status: 'rejected',
        rejectionReason,
      });
      setRejectingCompany(null);
      setRejectionReason('');
      fetchCompanies();
    } catch (err) {
      console.error('Failed to reject company', err);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">Company Verification Console</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Review, approve, or reject employer registrations before jobs go live.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
        {['all', 'pending', 'approved', 'rejected'].map((stg) => (
          <button
            key={stg}
            onClick={() => setStatusFilter(stg)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition capitalize ${
              statusFilter === stg
                ? 'bg-[#20a7db] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {stg}
          </button>
        ))}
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
                  <th className="px-6 py-3.5">Company & Recruiter</th>
                  <th className="px-6 py-3.5">Industry & Size</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {companies.map((comp) => (
                  <tr key={comp._id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900 text-sm">{comp.name}</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">
                        Recruiter: {comp.recruiterId?.name} ({comp.recruiterId?.email})
                      </div>
                      {comp.website && (
                        <a
                          href={comp.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#20a7db] hover:underline text-[11px] flex items-center gap-1 mt-0.5"
                        >
                          <span>{comp.website}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">
                      <div>{comp.industry || 'Technology'}</div>
                      <div className="text-slate-400 text-[11px]">{comp.size || '11-50'} employees • {comp.location || 'India'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={comp.verificationStatus} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {comp.verificationStatus !== 'approved' && (
                          <button
                            onClick={() => handleApprove(comp._id)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition shadow-sm"
                          >
                            Approve
                          </button>
                        )}
                        {comp.verificationStatus !== 'rejected' && (
                          <button
                            onClick={() => setRejectingCompany(comp)}
                            className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl transition border border-rose-200"
                          >
                            Reject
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
      {/* Reject Modal */}
      <Modal
        isOpen={!!rejectingCompany}
        onClose={() => setRejectingCompany(null)}
        title={`Reject Verification — ${rejectingCompany?.name}`}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-slate-700">Reason for Rejection</label>
            <textarea
              rows={3}
              required
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Could not verify business registration documents or active domain..."
              className="w-full p-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectingCompany(null)}
              className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-sm transition"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
