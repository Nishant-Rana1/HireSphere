import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, CheckCircle2, Award, Calendar, Briefcase } from 'lucide-react';
import API from '../../services/api';

export default function RecruiterAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await API.get('/analytics/recruiter');
        setData(res.data.data);
      } catch (err) {
        console.error('Failed to load analytics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <div className="w-8 h-8 border-4 border-[#20a7db] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const stageMap = data?.stageMap || {};

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">Recruitment Funnel & Pipeline Analytics</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Real-time candidate conversion rates across recruitment stages.
        </p>
      </div>

      {/* KPI Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Total Applicants</span>
          <div className="text-2xl font-extrabold text-slate-900">{data?.totalApplications || 0}</div>
          <p className="text-[11px] text-slate-500">Pipeline volume</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Shortlisted Rate</span>
          <div className="text-2xl font-extrabold text-[#1c96c5]">
            {data?.funnel?.find((f) => f.stage === 'Shortlisted')?.rate || 0}%
          </div>
          <p className="text-[11px] text-slate-500">Passed resume filter</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Interview Rate</span>
          <div className="text-2xl font-extrabold text-[#20a7db]">
            {data?.funnel?.find((f) => f.stage === 'Interview Scheduled')?.rate || 0}%
          </div>
          <p className="text-[11px] text-slate-500">Reached live rounds</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Overall Selection</span>
          <div className="text-2xl font-extrabold text-emerald-600">
            {data?.funnel?.find((f) => f.stage === 'Selected / Hired')?.rate || 0}%
          </div>
          <p className="text-[11px] text-slate-500">Offer acceptance rate</p>
        </div>
      </div>

      {/* Funnel Visualizer */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#20a7db]" />
          <span>Stage Conversion Funnel</span>
        </h3>

        <div className="space-y-4">
          {(data?.funnel || []).map((step, idx) => (
            <div key={step.stage} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-800">
                  {idx + 1}. {step.stage}
                </span>
                <span className="font-extrabold text-[#1c96c5]">
                  {step.count} candidates • {step.rate}%
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden">
                <div
                  className={`h-full transition-all duration-700 ${
                    idx === 0
                      ? 'bg-[#20a7db]'
                      : idx === 1
                      ? 'bg-[#62c1e5]'
                      : idx === 2
                      ? 'bg-[#a0d9ef]'
                      : idx === 3
                      ? 'bg-[#1c96c5]'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.max(4, step.rate)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stage Breakdown Matrix */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Current Candidate Distribution by Stage</h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          {Object.entries(stageMap).map(([stg, count]) => (
            <div key={stg} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-slate-500 font-medium">{stg}</span>
              <div className="text-lg font-bold text-slate-900">{count}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
