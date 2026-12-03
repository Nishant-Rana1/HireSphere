import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Video, Award, CheckCircle2, AlertCircle, XCircle, User } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import ScorecardModal from '../../components/recruiter/ScorecardModal';
import API from '../../services/api';
import { formatDateIST } from '../../utils/formatters';

export default function RecruiterInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedScorecardInterview, setSelectedScorecardInterview] = useState(null);

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      const res = await API.get('/interviews/my');
      setInterviews(res.data.interviews || []);
    } catch (err) {
      console.error('Failed to load interviews', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  const handleCancelInterview = async (id) => {
    if (window.confirm('Cancel this scheduled interview? The candidate will be notified.')) {
      try {
        await API.patch(`/interviews/${id}/cancel`);
        fetchInterviews();
      } catch (err) {
        console.error('Failed to cancel', err);
      }
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">Interview Operations & Scoring</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Conduct live interviews, reschedule meetings, and record 100-point evaluation scorecards.
        </p>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-slate-200">
          <div className="w-8 h-8 border-4 border-[#20a7db] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-500">Loading interview schedule...</p>
        </div>
      ) : interviews.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
          <Calendar className="w-10 h-10 text-[#1c96c5] mx-auto" />
          <h3 className="font-bold text-slate-800 text-sm">No interviews scheduled yet</h3>
          <p className="text-xs text-slate-500">
            Open any job's applicant pipeline to schedule a technical or behavioral round.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {interviews.map((item) => {
            const candidate = item.candidateId || {};
            const job = item.jobId || {};

            return (
              <div
                key={item._id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:border-[#62c1e5] transition space-y-4"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-[#cfecf7]/50 text-[#16546e] border border-[#a0d9ef]/70 flex items-center justify-center shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{candidate.name}</h3>
                      <p className="text-xs text-slate-500">{candidate.email} • Role: {job.title}</p>
                      <span className="inline-block mt-0.5 text-xs font-bold text-[#1c96c5]">
                        {item.round}
                      </span>
                    </div>
                  </div>

                  <StatusBadge status={item.status} />
                </div>

                {/* Details Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-xl text-xs">
                  <div>
                    <span className="text-slate-400 block font-medium">Date</span>
                    <span className="font-bold text-slate-800 block mt-0.5">{formatDateIST(item.date)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Time</span>
                    <span className="font-bold text-slate-800 block mt-0.5">
                      {item.time} IST ({item.durationMinutes || 45} mins)
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Type</span>
                    <span className="font-bold text-slate-800 block mt-0.5">{item.interviewType}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Meeting URL</span>
                    {item.meetingLink ? (
                      <a
                        href={item.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-[#20a7db] hover:underline truncate block mt-0.5"
                      >
                        Open Video Link
                      </a>
                    ) : (
                      <span className="text-slate-400">Not set</span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="text-[11px] text-slate-400">
                    Submit scorecard after conducting the round.
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedScorecardInterview(item)}
                      className="px-4 py-2 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
                    >
                      <Award className="w-4 h-4" />
                      <span>{item.status === 'Completed' ? 'View / Edit Scorecard' : 'Conduct Scorecard'}</span>
                    </button>

                    {item.status !== 'Cancelled' && (
                      <button
                        onClick={() => handleCancelInterview(item._id)}
                        className="px-3 py-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 font-semibold rounded-xl transition"
                      >
                        Cancel Round
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Scorecard Modal */}
      {selectedScorecardInterview && (
        <ScorecardModal
          isOpen={!!selectedScorecardInterview}
          onClose={() => setSelectedScorecardInterview(null)}
          interview={selectedScorecardInterview}
          onFeedbackSubmitted={fetchInterviews}
        />
      )}
    </div>
  );
}
