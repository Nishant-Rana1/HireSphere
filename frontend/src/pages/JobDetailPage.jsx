import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Building2,
  MapPin,
  Briefcase,
  Calendar,
  Users,
  CheckCircle2,
  ExternalLink,
  ArrowLeft,
  Upload,
  AlertCircle,
  FileText,
  IndianRupee,
} from 'lucide-react';
import SkillMatchBadge from '../components/common/SkillMatchBadge';
import Modal from '../components/common/Modal';
import API from '../services/api';
import { formatSalary, formatDateIST } from '../utils/formatters';

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, candidateProfile } = useSelector((state) => state.auth);

  const [job, setJob] = useState(null);
  const [matchData, setMatchData] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [loading, setLoading] = useState(true);

  // Apply Modal state
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [useProfileResume, setUseProfileResume] = useState(true);
  const [resumeFile, setResumeFile] = useState(null);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applySuccess, setApplySuccess] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/jobs/${id}`);
        setJob(res.data.job);
        setMatchData(res.data.matchData);
        setHasApplied(res.data.hasApplied);
      } catch (err) {
        console.error('Failed to load job', err);
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id, isAuthenticated]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      setApplying(true);
      setApplyError('');

      let finalResumeUrl = candidateProfile?.resumeUrl;

      if (!useProfileResume && resumeFile) {
        const formData = new FormData();
        formData.append('resume', resumeFile);
        const uploadRes = await API.post('/candidate/resume', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        finalResumeUrl = uploadRes.data.resumeUrl;
      }

      if (!finalResumeUrl) {
        setApplyError('Please upload a resume or add one to your profile to proceed.');
        setApplying(false);
        return;
      }

      await API.post('/applications', {
        jobId: job._id,
        coverLetter,
        resumeUrl: finalResumeUrl,
      });

      setApplySuccess(true);
      setHasApplied(true);
      setTimeout(() => {
        setIsApplyModalOpen(false);
        setApplySuccess(false);
      }, 2500);
    } catch (err) {
      setApplyError(err.response?.data?.message || 'Failed to submit application.');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#20a7db] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-800">Job Not Found</h2>
        <p className="text-xs text-slate-500">The requested job listing may have expired or been filled.</p>
        <Link to="/jobs" className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] inline-block">
          ← Back to All Jobs
        </Link>
      </div>
    );
  }

  const company = job.companyId || {};
  const salaryString = formatSalary(job.salaryRange);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Back Button */}
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#20a7db] transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Job Search</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Main Job Content (Left 2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#cfecf7]/40 border border-[#a0d9ef]/60 flex items-center justify-center shrink-0">
                  <Building2 className="w-7 h-7 text-[#20a7db]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-600">{company.name}</span>
                    {company.verificationStatus === 'approved' && (
                      <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                        Verified Employer
                      </span>
                    )}
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{job.title}</h1>
                </div>
              </div>

              {/* Apply / Status Button */}
              <div>
                {hasApplied ? (
                  <div className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-teal-50 text-teal-800 font-bold text-xs rounded-xl border border-teal-200">
                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                    <span>Application Submitted</span>
                  </div>
                ) : user?.role === 'recruiter' || user?.role === 'admin' ? (
                  <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-2 rounded-xl">
                    Recruiter View
                  </span>
                ) : (
                  <button
                    onClick={() => setIsApplyModalOpen(true)}
                    className="w-full sm:w-auto px-6 py-3 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold text-xs rounded-xl shadow-sm transition"
                  >
                    Apply Now
                  </button>
                )}
              </div>
            </div>

            {/* Key Attributes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block font-medium">Location</span>
                <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#20a7db]" />
                  <span>{job.location}</span>
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Employment Type</span>
                <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  <span>{job.jobType}</span>
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Salary Package</span>
                <span className="font-bold text-teal-800 flex items-center gap-1 mt-0.5">
                  <span>{salaryString}</span>
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Experience</span>
                <span className="font-bold text-slate-800 block mt-0.5">{job.experienceLevel}</span>
              </div>
            </div>
          </div>

          {/* Skill Matching Analysis Card */}
          {isAuthenticated && user?.role === 'candidate' && matchData && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
              <h3 className="font-bold text-slate-900 text-sm">Skill Match Analysis</h3>
              <p className="text-xs text-slate-500">
                Comparison of your candidate profile skills against the requirements for this role:
              </p>
              <SkillMatchBadge
                score={matchData.score}
                matchedSkills={matchData.matchedSkills}
                missingSkills={matchData.missingSkills}
              />
            </div>
          )}

          {/* Job Description */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 text-sm text-slate-700">
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-3">About the Role</h3>
              <p className="whitespace-pre-line leading-relaxed text-slate-600 text-xs sm:text-sm">{job.description}</p>
            </div>

            {/* Responsibilities */}
            {job.responsibilities && job.responsibilities.length > 0 && (
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-3">Key Responsibilities</h3>
                <ul className="space-y-2">
                  {job.responsibilities.map((r, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-slate-600 text-xs sm:text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#20a7db] mt-2 shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Qualifications */}
            {job.qualifications && job.qualifications.length > 0 && (
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-3">Requirements & Qualifications</h3>
                <ul className="space-y-2">
                  {job.qualifications.map((q, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-slate-600 text-xs sm:text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#20a7db] mt-2 shrink-0" />
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Required Skills */}
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-3">Required Technical Skills</h3>
              <div className="flex flex-wrap gap-2">
                {(job.requiredSkills || []).map((skill, idx) => (
                  <span
                    key={idx}
                    className="bg-[#cfecf7]/50 text-[#16546e] font-semibold px-3 py-1 rounded-xl text-xs border border-[#a0d9ef]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Info (Right col) */}
        <div className="space-y-6">
          {/* Company Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">About the Employer</h3>
            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-800">{company.name}</p>
              <p className="text-slate-500 leading-relaxed line-clamp-4">{company.description}</p>
            </div>

            <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Industry</span>
                <span className="font-semibold text-slate-800">{company.industry || 'Information Technology'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Company Size</span>
                <span className="font-semibold text-slate-800">{company.size || '51-200'} employees</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Headquarters</span>
                <span className="font-semibold text-slate-800">{company.location || 'India'}</span>
              </div>
              {company.website && (
                <div className="pt-2">
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1"
                  >
                    <span>Visit Company Website</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Job Overview Metadata */}
          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 text-xs space-y-3">
            <h4 className="font-bold text-slate-900">Posting Information</h4>
            <div className="flex justify-between text-slate-600">
              <span>Date Posted:</span>
              <span className="font-semibold text-slate-800">{formatDateIST(job.createdAt)}</span>
            </div>
            {job.deadline && (
              <div className="flex justify-between text-slate-600">
                <span>Application Deadline:</span>
                <span className="font-semibold text-slate-800">{formatDateIST(job.deadline)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Vacancies:</span>
              <span className="font-semibold text-slate-800">{job.vacancyCount || 1}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Applications Received:</span>
              <span className="font-semibold text-slate-800">{job.applicantCount || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <Modal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        title={`Apply for ${job.title}`}
      >
        {applySuccess ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Application Submitted Successfully</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Your application has been received by the recruiter. You can track status updates in your candidate dashboard.
            </p>
          </div>
        ) : (
          <form onSubmit={handleApply} className="space-y-4">
            {applyError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{applyError}</span>
              </div>
            )}

            {/* Resume Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">Choose Resume</label>
              {candidateProfile?.resumeUrl ? (
                <div className="space-y-2">
                  <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                    <input
                      type="radio"
                      checked={useProfileResume}
                      onChange={() => setUseProfileResume(true)}
                      className="accent-[#20a7db]"
                    />
                    <FileText className="w-4 h-4 text-[#20a7db] shrink-0" />
                    <div className="text-xs">
                      <span className="font-semibold text-slate-800">
                        {candidateProfile.resumeOriginalName || 'Saved Profile Resume (PDF)'}
                      </span>
                      <span className="text-slate-400 block text-[10px]">Active resume from your profile</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <input
                      type="radio"
                      checked={!useProfileResume}
                      onChange={() => setUseProfileResume(false)}
                      className="accent-[#20a7db]"
                    />
                    <Upload className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-xs font-semibold text-slate-700">Upload a different resume</span>
                  </label>
                </div>
              ) : (
                <p className="text-xs text-amber-700">No resume attached to profile yet. Please upload one below:</p>
              )}

              {(!useProfileResume || !candidateProfile?.resumeUrl) && (
                <div className="mt-2">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    required={!useProfileResume || !candidateProfile?.resumeUrl}
                    onChange={(e) => setResumeFile(e.target.files[0])}
                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#cfecf7] file:text-[#16546e] hover:file:bg-[#a0d9ef] cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* Cover Letter */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Cover Note (Optional)</label>
              <textarea
                rows={4}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Briefly introduce your relevant experience, technical background, and notice period..."
                className="w-full p-3 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsApplyModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={applying}
                className="px-6 py-2 text-xs font-bold text-white bg-[#20a7db] hover:bg-[#1c96c5] rounded-xl shadow-sm transition flex items-center gap-1.5 disabled:opacity-50"
              >
                {applying && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                <span>Submit Application</span>
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
