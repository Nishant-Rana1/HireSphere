import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Users,
  User,
  Search,
  Filter,
  ArrowLeft,
  Calendar,
  Award,
  FileCheck,
  ExternalLink,
  MessageSquare,
  Sparkles,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import SkillMatchBadge from '../../components/common/SkillMatchBadge';
import Modal from '../../components/common/Modal';
import ScorecardModal from '../../components/recruiter/ScorecardModal';
import OfferLetterModal from '../../components/recruiter/OfferLetterModal';
import API, { BACKEND_URL } from '../../services/api';

const stages = ['all', 'Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];

export default function JobApplicantsPage() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStage, setSelectedStage] = useState('all');
  const [search, setSearch] = useState('');

  // Modals
  const [selectedAppForInterview, setSelectedAppForInterview] = useState(null);
  const [selectedAppForScorecard, setSelectedAppForScorecard] = useState(null);
  const [selectedAppForOffer, setSelectedAppForOffer] = useState(null);

  // Schedule Interview Form State
  const [interviewDate, setInterviewDate] = useState('');
  const [interviewTime, setInterviewTime] = useState('14:00');
  const [interviewRound, setInterviewRound] = useState('Round 1 - Technical Interview');
  const [interviewType, setInterviewType] = useState('Video');
  const [meetingLink, setMeetingLink] = useState('https://meet.google.com/xyz-hiresphere-session');
  const [interviewNotes, setInterviewNotes] = useState('');
  const [scheduleLoading, setScheduleLoading] = useState(false);

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/applications/job/${jobId}?status=${selectedStage}`);
      setJob(res.data.job);
      setApplications(res.data.applications || []);
    } catch (err) {
      console.error('Failed to load job applications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
  }, [jobId, selectedStage]);

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await API.patch(`/applications/${appId}/status`, { status: newStatus });
      fetchApplicants();
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAppForInterview) return;

    try {
      setScheduleLoading(true);
      await API.post('/interviews', {
        applicationId: selectedAppForInterview._id,
        round: interviewRound,
        date: interviewDate,
        time: interviewTime,
        interviewType,
        meetingLink,
        notes: interviewNotes,
      });

      setSelectedAppForInterview(null);
      fetchApplicants();
    } catch (err) {
      console.error('Failed to schedule interview', err);
    } finally {
      setScheduleLoading(false);
    }
  };

  const filteredApps = applications.filter((app) => {
    const candidate = app.candidateId || {};
    const nameMatch = (candidate.name || '').toLowerCase().includes(search.toLowerCase());
    const emailMatch = (candidate.email || '').toLowerCase().includes(search.toLowerCase());
    return nameMatch || emailMatch;
  });

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Back button & Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/recruiter/jobs"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#20a7db] transition mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Jobs</span>
          </Link>
          <h1 className="text-xl font-extrabold text-slate-900">
            {job?.title || 'Job Applicants'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Recruitment Pipeline • {applications.length} Total Candidates
          </p>
        </div>
      </div>

      {/* Stage Filters & Search */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Stage pills */}
          <div className="flex flex-wrap gap-1.5 w-full sm:w-auto">
            {stages.map((stg) => (
              <button
                key={stg}
                onClick={() => setSelectedStage(stg)}
                className={`text-xs px-3 py-1.5 rounded-xl font-bold transition capitalize ${
                  selectedStage === stg
                    ? 'bg-[#20a7db] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {stg}
              </button>
            ))}
          </div>

          {/* Search box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search candidate name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
            />
          </div>
        </div>
      </div>

      {/* Candidates List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-slate-200">
          <div className="w-8 h-8 border-4 border-[#20a7db] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-500">Loading applicants...</p>
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8 space-y-2">
          <Users className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="font-bold text-slate-800 text-sm">No candidates in this stage</h3>
          <p className="text-xs text-slate-500">Select another stage filter to inspect candidates.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => {
            const candidate = app.candidateId || {};
            const profile = app.candidateProfile || {};
            const interviews = app.interviews || [];
            const latestInterview = interviews[interviews.length - 1];

            return (
              <div
                key={app._id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:border-[#62c1e5] transition space-y-4"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  {/* Candidate Info */}
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-[#cfecf7]/50 text-[#16546e] border border-[#a0d9ef]/70 flex items-center justify-center shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{candidate.name}</h3>
                      <p className="text-xs text-slate-500">
                        {candidate.email} • {candidate.phone || 'No phone'}
                      </p>
                      {profile.headline && (
                        <p className="text-xs text-[#1c96c5] font-medium mt-0.5 line-clamp-1">
                          {profile.headline}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Skill Match Score & Stage Dropdown */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="px-3 py-1 bg-[#cfecf7]/50 border border-[#a0d9ef] rounded-xl text-xs font-bold text-[#1c96c5] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#20a7db]" />
                      <span>{app.matchScore}% Skill Match</span>
                    </div>

                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app._id, e.target.value)}
                      className="px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#20a7db] shadow-sm cursor-pointer"
                    >
                      <option value="Applied">Applied</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Interview Scheduled">Interview Scheduled</option>
                      <option value="Selected">Selected / Offer</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                </div>

                {/* Skills Overlap Breakdown */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="font-semibold text-slate-500 mr-1 text-[11px]">Matched Skills:</span>
                  {(app.matchedSkills || []).map((s, idx) => (
                    <span key={idx} className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-lg text-[11px] font-medium border border-emerald-100">
                      ✓ {s}
                    </span>
                  ))}
                  {(app.missingSkills || []).map((s, idx) => (
                    <span key={idx} className="bg-rose-50 text-rose-600 px-2 py-0.5 rounded-lg text-[11px] font-medium border border-rose-100">
                      ✗ {s}
                    </span>
                  ))}
                </div>

                {/* Candidate Cover Letter Snippet */}
                {app.coverLetter && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
                    <span className="font-bold text-slate-700 block mb-0.5">Cover Letter:</span>
                    <p className="line-clamp-2">{app.coverLetter}</p>
                  </div>
                )}

                {/* Action Buttons Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                  {/* Left: View Resume */}
                  {app.resumeUrl ? (
                    <a
                      href={
  app.resumeUrl?.startsWith('http')
    ? app.resumeUrl
    : `${BACKEND_URL}${app.resumeUrl}`
}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1"
                    >
                      <span>View Submitted Resume (PDF)</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-slate-400 italic">No resume attached</span>
                  )}

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2">
                    {/* Schedule Interview */}
                    <button
                      onClick={() => {
                        setSelectedAppForInterview(app);
                        setInterviewDate(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
                      }}
                      className="px-3 py-1.5 bg-[#cfecf7]/50 hover:bg-[#cfecf7] text-[#1c96c5] border border-[#a0d9ef] font-bold rounded-xl transition flex items-center gap-1"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Schedule Interview</span>
                    </button>

                    {/* Scorecard Modal (if interview exists) */}
                    {latestInterview && (
                      <button
                        onClick={() => setSelectedAppForScorecard(latestInterview)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition flex items-center gap-1"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Scorecard</span>
                      </button>
                    )}

                    {/* Offer Letter Modal (for Selected candidates) */}
                    {app.status === 'Selected' && (
                      <button
                        onClick={() => setSelectedAppForOffer(app)}
                        className={`px-3 py-1.5 font-bold rounded-xl transition flex items-center gap-1 shadow-sm ${
                          app.offerLetter?.sentToCandidate
                            ? 'bg-[#20a7db] hover:bg-[#1c96c5] text-white'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <FileCheck className="w-3.5 h-3.5" />
                        <span>
                          {app.offerLetter?.sentToCandidate ? 'Offer Sent (View)' : 'Generate & Send Offer'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule Interview Modal */}
      <Modal
        isOpen={!!selectedAppForInterview}
        onClose={() => setSelectedAppForInterview(null)}
        title={`Schedule Interview — ${selectedAppForInterview?.candidateId?.name}`}
      >
        <form onSubmit={handleScheduleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-slate-700">Interview Round Name</label>
            <input
              type="text"
              required
              value={interviewRound}
              onChange={(e) => setInterviewRound(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Interview Date</label>
              <input
                type="date"
                required
                value={interviewDate}
                onChange={(e) => setInterviewDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Interview Time</label>
              <input
                type="time"
                required
                value={interviewTime}
                onChange={(e) => setInterviewTime(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700">Interview Type</label>
            <select
              value={interviewType}
              onChange={(e) => setInterviewType(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
            >
              <option value="Video">Video Call (Google Meet / Zoom)</option>
              <option value="Phone">Phone Interview</option>
              <option value="In-Person">In-Person Onsite</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700">Meeting Link / Location</label>
            <input
              type="text"
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              placeholder="https://meet.google.com/..."
              className="w-full px-3 py-2 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700">Preparation Instructions (Optional)</label>
            <textarea
              rows={2}
              value={interviewNotes}
              onChange={(e) => setInterviewNotes(e.target.value)}
              placeholder="System design, live coding on MERN stack..."
              className="w-full p-2.5 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSelectedAppForInterview(null)}
              className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={scheduleLoading}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
            >
              {scheduleLoading && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              <span>Confirm & Notify Candidate</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Scorecard Modal */}
      {selectedAppForScorecard && (
        <ScorecardModal
          isOpen={!!selectedAppForScorecard}
          onClose={() => setSelectedAppForScorecard(null)}
          interview={selectedAppForScorecard}
          onFeedbackSubmitted={fetchApplicants}
        />
      )}

      {/* Offer Letter Modal */}
      {selectedAppForOffer && (
        <OfferLetterModal
          isOpen={!!selectedAppForOffer}
          onClose={() => setSelectedAppForOffer(null)}
          application={selectedAppForOffer}
          onOfferSent={fetchApplicants}
        />
      )}
    </div>
  );
}
