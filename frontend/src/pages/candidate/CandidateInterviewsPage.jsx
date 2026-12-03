import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Video, User, Building2, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import API from '../../services/api';
import { formatDateIST } from '../../utils/formatters';

export default function CandidateInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
    fetchInterviews();
  }, []);

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">Scheduled Interviews</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          View upcoming video rounds, meeting invitations, and recruiter interview notes.
        </p>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-slate-200">
          <div className="w-8 h-8 border-4 border-[#20a7db] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-500">Loading interview schedule...</p>
        </div>
      ) : interviews.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#cfecf7]/50 text-[#1c96c5] flex items-center justify-center mx-auto">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-sm">No interviews scheduled yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            When recruiters shortlist your application and schedule a video or phone round, meeting details will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {interviews.map((item) => {
            const job = item.jobId || {};
            const company = job.companyId || {};
            const interviewer = item.interviewerId || {};

            return (
              <div
                key={item._id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:border-[#62c1e5] transition space-y-4"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#cfecf7] text-[#1c96c5] border border-[#a0d9ef] flex items-center justify-center shrink-0">
                      <Video className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500">{company.name}</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-xs font-semibold text-[#1c96c5]">{job.title}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">{item.round}</h3>
                    </div>
                  </div>

                  <StatusBadge status={item.status} />
                </div>

                {/* Details Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-xl text-xs">
                  <div>
                    <span className="text-slate-400 block font-medium">Date</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>{formatDateIST(item.date)}</span>
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Time</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{item.time} IST ({item.durationMinutes || 45} mins)</span>
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Format</span>
                    <span className="font-bold text-slate-800 block mt-0.5">{item.interviewType}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Interviewer</span>
                    <span className="font-bold text-slate-800 block mt-0.5 truncate">
                      {interviewer.name || 'Hiring Team'}
                    </span>
                  </div>
                </div>

                {/* Recruiter Prep Notes */}
                {item.notes && (
                  <div className="text-xs p-3 bg-[#cfecf7]/40 rounded-xl border border-[#a0d9ef] text-slate-800">
                    <span className="font-bold block mb-0.5 text-[#1c96c5]">Preparation Note:</span>
                    <p className="text-slate-700">{item.notes}</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-400">
                    Please ensure good lighting and microphone connectivity before joining.
                  </span>

                  {item.meetingLink && item.status !== 'Cancelled' ? (
                    <a
                      href={item.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
                    >
                      <Video className="w-4 h-4" />
                      <span>Join Meeting</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400 italic">No meeting link provided</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
