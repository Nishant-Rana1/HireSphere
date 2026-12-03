import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Plus,
  Users,
  Edit,
  Trash2,
  Lock,
  Unlock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import API from '../../services/api';
import { formatSalary } from '../../utils/formatters';
import { INDIAN_LOCATIONS } from '../../utils/constants';

export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requiredSkills: '',
    location: 'Chandigarh',
    jobType: 'Full-time',
    experienceLevel: 'Mid-Level',
    salaryMin: 600000,
    salaryMax: 1200000,
    vacancyCount: 1,
    deadline: '',
  });

  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await API.get('/jobs/recruiter/my-jobs');
      setJobs(res.data.jobs || []);
    } catch (err) {
      console.error('Failed to load recruiter jobs', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleOpenCreate = () => {
    setEditingJob(null);
    setFormData({
      title: '',
      description: '',
      requiredSkills: '',
      location: 'Chandigarh',
      jobType: 'Full-time',
      experienceLevel: 'Mid-Level',
      salaryMin: 600000,
      salaryMax: 1200000,
      vacancyCount: 1,
      deadline: '',
    });
    setFormError('');
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (job) => {
    setEditingJob(job);
    setFormData({
      title: job.title,
      description: job.description,
      requiredSkills: (job.requiredSkills || []).join(', '),
      location: job.location,
      jobType: job.jobType,
      experienceLevel: job.experienceLevel,
      salaryMin: job.salaryRange?.min || 600000,
      salaryMax: job.salaryRange?.max || 1200000,
      vacancyCount: job.vacancyCount || 1,
      deadline: job.deadline ? job.deadline.split('T')[0] : '',
    });
    setFormError('');
    setIsCreateModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      setFormError('');

      const payload = {
        title: formData.title,
        description: formData.description,
        requiredSkills: formData.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
        location: formData.location,
        jobType: formData.jobType,
        experienceLevel: formData.experienceLevel,
        salaryRange: {
          min: Number(formData.salaryMin),
          max: Number(formData.salaryMax),
          currency: 'INR',
          period: 'year',
        },
        vacancyCount: Number(formData.vacancyCount),
        deadline: formData.deadline || null,
      };

      if (editingJob) {
        await API.put(`/jobs/${editingJob._id}`, payload);
      } else {
        await API.post('/jobs', payload);
      }

      setIsCreateModalOpen(false);
      fetchJobs();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save job posting.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleToggleClose = async (jobId) => {
    try {
      await API.patch(`/jobs/${jobId}/close`);
      fetchJobs();
    } catch (err) {
      console.error('Failed to toggle job status', err);
    }
  };

  const handleDelete = async (jobId) => {
    if (window.confirm('Are you sure you want to archive this job posting?')) {
      try {
        await API.delete(`/jobs/${jobId}`);
        fetchJobs();
      } catch (err) {
        console.error('Failed to archive job', err);
      }
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Manage Job Postings</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Create, update, and manage your published recruitment openings across India.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Job</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-slate-200">
          <div className="w-8 h-8 border-4 border-[#20a7db] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-500">Loading jobs...</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#cfecf7]/50 text-[#1c96c5] flex items-center justify-center mx-auto">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-sm">No jobs posted yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Create your first job listing to start receiving candidate applications.
          </p>
          <button
            onClick={handleOpenCreate}
            className="mt-2 px-5 py-2 bg-[#20a7db] text-white font-bold text-xs rounded-xl shadow-sm hover:bg-[#1c96c5] transition"
          >
            Create Job Now
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="px-6 py-3.5">Job Title & Format</th>
                  <th className="px-6 py-3.5">Salary Package</th>
                  <th className="px-6 py-3.5">Applicants</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-slate-50/70 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900 text-sm">{job.title}</div>
                      <div className="text-slate-500 mt-0.5">
                        {job.jobType} • {job.location} • {job.experienceLevel}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {formatSalary(job.salaryRange)}
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        to={`/recruiter/jobs/${job._id}/applicants`}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#cfecf7]/50 hover:bg-[#cfecf7] text-[#1c96c5] font-bold rounded-lg border border-[#a0d9ef] transition"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{job.totalApplications || 0} Candidates</span>
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/recruiter/jobs/${job._id}/applicants`}
                          className="p-1.5 text-[#20a7db] hover:bg-[#cfecf7]/40 rounded-lg"
                          title="View Applicants Pipeline"
                        >
                          <Users className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleOpenEdit(job)}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg"
                          title="Edit Job"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleClose(job._id)}
                          className={`p-1.5 rounded-lg ${
                            job.status === 'closed'
                              ? 'text-emerald-600 hover:bg-emerald-50'
                              : 'text-amber-600 hover:bg-amber-50'
                          }`}
                          title={job.status === 'closed' ? 'Reopen Job' : 'Close Job'}
                        >
                          {job.status === 'closed' ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleDelete(job._id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                          title="Archive Job"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Job Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={editingJob ? 'Edit Job Posting' : 'Create New Job Posting'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {formError && (
            <div className="p-3 bg-rose-50 text-rose-700 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="font-bold text-slate-700">Job Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Senior Frontend Developer (React / Next.js)"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Location (City)</label>
              <select
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
              >
                {INDIAN_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Job Type</label>
              <select
                value={formData.jobType}
                onChange={(e) => setFormData({ ...formData, jobType: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
                <option value="Remote">Remote</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Experience Level</label>
              <select
                value={formData.experienceLevel}
                onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
              >
                <option value="Entry">Entry (0-2 yrs)</option>
                <option value="Mid-Level">Mid-Level (2-5 yrs)</option>
                <option value="Senior">Senior (5+ yrs)</option>
                <option value="Lead/Principal">Lead/Principal (8+ yrs)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Min Salary (₹ INR / Year)</label>
              <input
                type="number"
                step="50000"
                value={formData.salaryMin}
                onChange={(e) => setFormData({ ...formData, salaryMin: e.target.value })}
                placeholder="600000"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Max Salary (₹ INR / Year)</label>
              <input
                type="number"
                step="50000"
                value={formData.salaryMax}
                onChange={(e) => setFormData({ ...formData, salaryMax: e.target.value })}
                placeholder="1200000"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700">Required Skills (Comma separated)</label>
            <input
              type="text"
              required
              placeholder="React, Node.js, Express, MongoDB, TypeScript"
              value={formData.requiredSkills}
              onChange={(e) => setFormData({ ...formData, requiredSkills: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700">Job Description & Responsibilities</label>
            <textarea
              rows={4}
              required
              placeholder="Outline role objectives, duties, and ideal candidate profile..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Vacancies</label>
              <input
                type="number"
                min="1"
                value={formData.vacancyCount}
                onChange={(e) => setFormData({ ...formData, vacancyCount: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Deadline (Optional)</label>
              <input
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formLoading}
              className="px-6 py-2 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
            >
              {formLoading && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              <span>{editingJob ? 'Save Changes' : 'Publish Job'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
