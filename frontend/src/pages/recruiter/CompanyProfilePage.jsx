import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Building2, Save, CheckCircle2, AlertCircle, ExternalLink, ShieldCheck } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import API from '../../services/api';
import { setCompany } from '../../redux/slices/authSlice';

export default function CompanyProfilePage() {
  const dispatch = useDispatch();
  const [company, setCompanyState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    website: '',
    industry: 'Technology',
    location: '',
    size: '11-50',
  });

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        setLoading(true);
        const res = await API.get('/companies/my');
        if (res.data.company) {
          setCompanyState(res.data.company);
          setFormData({
            name: res.data.company.name || '',
            description: res.data.company.description || '',
            website: res.data.company.website || '',
            industry: res.data.company.industry || 'Technology',
            location: res.data.company.location || '',
            size: res.data.company.size || '11-50',
          });
        }
      } catch (err) {
        console.error('Failed to load company profile', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCompany();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaveLoading(true);
      setError('');

      let res;
      if (company?._id) {
        res = await API.put(`/companies/${company._id}`, formData);
      } else {
        res = await API.post('/companies', formData);
      }

      setCompanyState(res.data.company);
      dispatch(setCompany(res.data.company));
      setSuccess('Company profile saved successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update company profile.');
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <div className="w-8 h-8 border-4 border-[#20a7db] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Company Profile</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Maintain your organization identity and verify your employer profile.
          </p>
        </div>

        {company && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Verification:</span>
            <StatusBadge status={company.verificationStatus} />
          </div>
        )}
      </div>

      {company?.verificationStatus === 'pending' && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
          <span className="font-bold block">Company Registration Under Admin Review</span>
          <p>
            Your organization details are being verified by the platform administration team. You can still draft job listings in the meantime.
          </p>
        </div>
      )}

      {company?.verificationStatus === 'rejected' && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1">
          <span className="font-bold block">Verification Rejected</span>
          <p>{company.rejectionReason || 'Please review your organization documentation and reach out to support.'}</p>
        </div>
      )}

      {success && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="font-bold text-slate-700">Company Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] font-semibold"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="font-bold text-slate-700">Company Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="What does your company do? What is your mission and engineering culture?"
              className="w-full p-3 border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-slate-700">Website URL</label>
            <input
              type="url"
              placeholder="https://company.com"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-slate-700">Industry</label>
            <input
              type="text"
              value={formData.industry}
              onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-slate-700">Company Size (Employees)</label>
            <select
              value={formData.size}
              onChange={(e) => setFormData({ ...formData, size: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
            >
              <option value="1-10">1-10 employees</option>
              <option value="11-50">11-50 employees</option>
              <option value="51-200">51-200 employees</option>
              <option value="201-500">201-500 employees</option>
              <option value="500+">500+ employees</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-slate-700">Location / Headquarters</label>
            <input
              type="text"
              placeholder="e.g. Chandigarh, Mohali, Bangalore, Noida, Gurugram"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100">
          <button
            type="submit"
            disabled={saveLoading}
            className="px-6 py-2.5 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            {saveLoading && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            <Save className="w-4 h-4" />
            <span>Save Company Details</span>
          </button>
        </div>
      </form>
    </div>
  );
}
