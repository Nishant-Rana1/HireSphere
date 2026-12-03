import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Briefcase,
  Users,
  CheckCircle2,
  Calendar,
  TrendingUp,
  Plus,
  ArrowRight,
  Sparkles,
  Building2,
  AlertCircle,
} from 'lucide-react';
import API from '../../services/api';

export default function RecruiterDashboard() {
  const { user, company } = useSelector((state) => state.auth);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await API.get('/analytics/recruiter');
        setAnalytics(res.data.data);
      } catch (err) {
        console.error('Failed to load recruiter analytics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-[#1c96c5] to-[#20a7db] rounded-2xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-[#cfecf7]/50">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[#cfecf7] font-bold text-xs uppercase tracking-wider">Recruiter Workspace</span>
            {company?.verificationStatus === 'approved' && (
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-400/40">
                Verified Company
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">{user?.name}</h1>
          <p className="text-white/90 text-xs sm:text-sm">
            {company?.name ? `${company.name} Hiring Dashboard` : 'Manage jobs and candidate pipelines'}
          </p>
        </div>

        <Link
          to="/recruiter/jobs"
          className="px-5 py-2.5 bg-white hover:bg-slate-50 text-[#1c96c5] font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4 text-[#20a7db]" />
          <span>Post New Job</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Jobs</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-slate-900">{analytics?.totalJobs || 0}</span>
            <Briefcase className="w-5 h-5 text-[#20a7db]" />
          </div>
          <p className="text-[11px] text-slate-500">{analytics?.activeJobs || 0} active openings</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Applicants</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-[#1c96c5]">{analytics?.totalApplications || 0}</span>
            <Users className="w-5 h-5 text-[#20a7db]" />
          </div>
          <p className="text-[11px] text-slate-500">Across all job postings</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Interviews</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-[#1c96c5]">{analytics?.scheduledInterviews || 0}</span>
            <Calendar className="w-5 h-5 text-[#62c1e5]" />
          </div>
          <p className="text-[11px] text-slate-500">Upcoming live rounds</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Hired / Selected</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-extrabold text-emerald-600">{analytics?.hiredCount || 0}</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-[11px] text-slate-500">Successful hires</p>
        </div>
      </div>

      {/* Recruitment Funnel Visualizer */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#20a7db]" />
              <span>Hiring Pipeline & Funnel Metrics</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Stage-wise candidate progression across active recruitment pipelines
            </p>
          </div>
          <Link
            to="/recruiter/analytics"
            className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1"
          >
            <span>Detailed Breakdown</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Funnel Bars */}
        <div className="space-y-3">
          {(analytics?.funnel || []).map((stage) => (
            <div key={stage.stage} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-700">{stage.stage}</span>
                <span className="font-extrabold text-[#1c96c5]">
                  {stage.count} candidates ({stage.rate}%)
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full transition-all duration-700 ${
                    stage.stage === 'Selected / Hired'
                      ? 'bg-emerald-500'
                      : stage.stage === 'Interview Scheduled'
                      ? 'bg-[#1c96c5]'
                      : stage.stage === 'Shortlisted'
                      ? 'bg-[#62c1e5]'
                      : 'bg-[#20a7db]'
                  }`}
                  style={{ width: `${Math.max(5, stage.rate)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Job Openings */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Active Job Postings</h3>
          <Link
            to="/recruiter/jobs"
            className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1"
          >
            <span>Manage All Jobs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!analytics?.topJobs || analytics.topJobs.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No job postings created yet. Click "Post New Job" above to start hiring!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {analytics.topJobs.map((job) => (
              <div key={job.id} className="py-3.5 flex items-center justify-between gap-4 text-xs">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{job.title}</h4>
                  <span className="text-slate-400 capitalize">{job.status} opening</span>
                </div>

                <div className="flex items-center gap-4">
                  <span className="bg-[#cfecf7]/50 text-[#1c96c5] border border-[#a0d9ef] font-bold px-2.5 py-1 rounded-xl">
                    {job.applicantCount} applicants
                  </span>
                  <Link
                    to={`/recruiter/jobs/${job.id}/applicants`}
                    className="px-3 py-1.5 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold rounded-xl transition"
                  >
                    View Pipeline
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
