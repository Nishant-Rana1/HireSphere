import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Briefcase,
  ClipboardList,
  Calendar,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  FileText,
} from 'lucide-react';
import API from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDateIST, formatSalary } from '../../utils/formatters';

export default function CandidateDashboard() {
  const { user, candidateProfile } = useSelector((state) => state.auth);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [appRes, intRes, recRes] = await Promise.all([
          API.get('/applications/my'),
          API.get('/interviews/my'),
          API.get('/jobs?limit=3'),
        ]);

        setApplications(appRes.data.applications || []);
        setInterviews(intRes.data.interviews || []);
        setRecommendedJobs(recRes.data.jobs || []);
      } catch (err) {
        console.error('Error loading dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const completion = candidateProfile?.completionPercentage || 20;

  const shortlistedCount = applications.filter((a) =>
    ['Shortlisted', 'Interview Scheduled', 'Selected'].includes(a.status)
  ).length;

  const upcomingInterview = interviews.find((i) => i.status === 'Scheduled');

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-[#1c96c5] to-[#20a7db] rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg shadow-[#cfecf7]/50">
        <div className="max-w-2xl space-y-2">
          <span className="text-[#cfecf7] font-bold text-xs uppercase tracking-wider">Candidate Portal</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Welcome back, {user?.name}!</h1>
          <p className="text-white/90 text-xs sm:text-sm">
            {candidateProfile?.headline ||
              'Keep your profile updated with recent skills and resume to receive direct interview requests.'}
          </p>
        </div>
      </div>

      {/* Profile Completion Bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#20a7db]" />
              <span>Profile Completeness: {completion}%</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Completed profiles receive significantly more recruiter shortlist notifications
            </p>
          </div>
          <Link
            to="/candidate/profile"
            className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1"
          >
            <span>Update Profile & Resume</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
          <div
            className={`h-full transition-all duration-700 ${
              completion >= 80 ? 'bg-emerald-500' : completion >= 50 ? 'bg-[#20a7db]' : 'bg-amber-500'
            }`}
            style={{ width: `${completion}%` }}
          />
        </div>

        {/* Checklist */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs">
          <div className="flex items-center gap-1.5">
            <CheckCircle2
              className={`w-4 h-4 ${
                candidateProfile?.headline ? 'text-emerald-500' : 'text-slate-300'
              }`}
            />
            <span className={candidateProfile?.headline ? 'text-slate-700 font-medium' : 'text-slate-400'}>
              Professional Headline
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2
              className={`w-4 h-4 ${
                candidateProfile?.skills?.length >= 3 ? 'text-emerald-500' : 'text-slate-300'
              }`}
            />
            <span className={candidateProfile?.skills?.length >= 3 ? 'text-slate-700 font-medium' : 'text-slate-400'}>
              Core Tech Skills
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2
              className={`w-4 h-4 ${
                candidateProfile?.resumeUrl ? 'text-emerald-500' : 'text-slate-300'
              }`}
            />
            <span className={candidateProfile?.resumeUrl ? 'text-slate-700 font-medium' : 'text-slate-400'}>
              PDF Resume Uploaded
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2
              className={`w-4 h-4 ${
                candidateProfile?.experience?.length > 0 ? 'text-emerald-500' : 'text-slate-300'
              }`}
            />
            <span className={candidateProfile?.experience?.length > 0 ? 'text-slate-700 font-medium' : 'text-slate-400'}>
              Work Experience
            </span>
          </div>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Applications</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-slate-900">{applications.length}</span>
            <ClipboardList className="w-5 h-5 text-[#20a7db]" />
          </div>
          <p className="text-[11px] text-slate-500">Submitted to companies</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Shortlisted</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-emerald-600">{shortlistedCount}</span>
            <TrendingUp className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-[11px] text-slate-500">Active hiring rounds</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Interviews</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-[#1c96c5]">{interviews.length}</span>
            <Calendar className="w-5 h-5 text-[#20a7db]" />
          </div>
          <p className="text-[11px] text-slate-500">Scheduled rounds</p>
        </div>
      </div>

      {/* Upcoming Interview Alert (if any) */}
      {upcomingInterview && (
        <div className="bg-gradient-to-r from-[#cfecf7]/60 via-[#a0d9ef]/30 to-white border border-[#a0d9ef] rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#20a7db] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1c96c5]">
                Upcoming Interview
              </span>
              <h4 className="text-sm font-bold text-slate-900 mt-0.5">
                {upcomingInterview.jobId?.title} — {upcomingInterview.round}
              </h4>
              <p className="text-xs text-slate-600 mt-0.5">
                {formatDateIST(upcomingInterview.date)} at {upcomingInterview.time} ({upcomingInterview.interviewType})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {upcomingInterview.meetingLink && (
              <a
                href={upcomingInterview.meetingLink}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold text-xs rounded-xl shadow-sm transition"
              >
                Join Video Call
              </a>
            )}
            <Link
              to="/candidate/interviews"
              className="px-3 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs rounded-xl transition"
            >
              View Calendar
            </Link>
          </div>
        </div>
      )}

      {/* Recent Applications Strip */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">Recent Applications</h3>
          <Link
            to="/candidate/applications"
            className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1"
          >
            <span>View All Applications</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {applications.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            You haven't submitted any job applications yet.{' '}
            <Link to="/jobs" className="text-[#20a7db] font-bold hover:underline">
              Browse jobs across India
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {applications.slice(0, 3).map((app) => (
              <div key={app._id} className="py-3.5 flex items-center justify-between gap-4 text-xs">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{app.jobId?.title}</h4>
                  <span className="text-slate-500">
                    {app.jobId?.companyId?.name} • Applied on {formatDateIST(app.appliedAt)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-[#1c96c5] bg-[#cfecf7]/60 border border-[#a0d9ef] px-2.5 py-0.5 rounded-full text-[11px]">
                    {app.matchScore}% Match
                  </span>
                  <StatusBadge status={app.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
