import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileCheck,
  Download,
  Printer,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import {
  downloadOfferLetterFile,
  printOfferLetterHTML,
} from '../../components/recruiter/OfferLetterModal';
import API from '../../services/api';
import { formatDateIST, formatCurrencyINR } from '../../utils/formatters';

const stages = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected'];

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedApp, setExpandedApp] = useState(null);
  const [selectedOfferApp, setSelectedOfferApp] = useState(null);

  useEffect(() => {
    const fetchApps = async () => {
      try {
        setLoading(true);
        const res = await API.get('/applications/my');
        setApplications(res.data.applications || []);
      } catch (err) {
        console.error('Failed to load applications', err);
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, []);

  const toggleExpand = (id) => {
    setExpandedApp(expandedApp === id ? null : id);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">Application Status & History</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Track the live progression of your recruitment applications across hiring teams.
        </p>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-slate-200">
          <div className="w-8 h-8 border-4 border-[#20a7db] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-500">Loading your applications...</p>
        </div>
      ) : applications.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#cfecf7]/50 text-[#1c96c5] flex items-center justify-center mx-auto">
            <ClipboardList className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-sm">No applications submitted yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Explore active job listings across top Indian companies and submit your application today.
          </p>
          <Link
            to="/jobs"
            className="inline-block mt-2 px-5 py-2 bg-[#20a7db] text-white font-bold text-xs rounded-xl shadow-sm hover:bg-[#1c96c5] transition"
          >
            Find Open Positions
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const job = app.jobId || {};
            const company = job.companyId || {};
            const isExpanded = expandedApp === app._id;
            const isRejected = app.status === 'Rejected';

            // Find current stage index
            const currentStageIndex = stages.indexOf(app.status);

            return (
              <div
                key={app._id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:border-[#62c1e5] transition"
              >
                {/* Main Card Header */}
                <div className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-[#cfecf7]/40 border border-[#a0d9ef]/60 flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5 text-[#20a7db]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500">{company.name}</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-xs text-slate-400">
                          Applied {formatDateIST(app.appliedAt)}
                        </span>
                      </div>
                      <Link
                        to={`/jobs/${job._id}`}
                        className="font-bold text-slate-900 hover:text-[#20a7db] text-base block mt-0.5"
                      >
                        {job.title}
                      </Link>
                    </div>
                  </div>

                  {/* Badges & Actions */}
                  <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                    <span className="text-xs font-semibold text-[#1c96c5] bg-[#cfecf7]/60 border border-[#a0d9ef] px-2.5 py-1 rounded-xl">
                      {app.matchScore}% Skill Match
                    </span>
                    <StatusBadge status={app.status} />
                    <button
                      onClick={() => toggleExpand(app._id)}
                      className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
                      title={isExpanded ? 'Collapse timeline' : 'Expand timeline'}
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Status Stepper Timeline */}
                <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100">
                  <div className="relative flex items-center justify-between max-w-2xl mx-auto">
                    {/* Connecting Bar */}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 -z-0" />

                    {isRejected ? (
                      <div className="w-full py-2 text-center text-xs font-bold text-rose-700 bg-rose-50 rounded-xl border border-rose-200">
                        Application Status: Not Selected / Archived
                      </div>
                    ) : (
                      stages.map((stageName, idx) => {
                        const isCompleted = currentStageIndex >= idx;
                        const isCurrent = currentStageIndex === idx;

                        return (
                          <div key={stageName} className="relative z-10 flex flex-col items-center">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                                isCompleted
                                  ? 'bg-[#20a7db] text-white ring-4 ring-[#cfecf7]'
                                  : 'bg-white text-slate-400 border-2 border-slate-300'
                              }`}
                            >
                              {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                            </div>
                            <span
                              className={`text-[10px] mt-1.5 font-semibold text-center hidden sm:block ${
                                isCurrent
                                  ? 'text-[#20a7db] font-extrabold'
                                  : isCompleted
                                  ? 'text-slate-700'
                                  : 'text-slate-400'
                              }`}
                            >
                              {stageName}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Official Offer Letter Banner (when sent by recruiter) */}
                {app.status === 'Selected' && app.offerLetter?.sentToCandidate && (
                  <div className="px-6 py-4 bg-emerald-50/70 border-t border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                        <FileCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                          Official Offer Letter Received • Ref: {app.offerLetter.referenceId}
                        </span>
                        <h4 className="font-bold text-slate-900 mt-0.5">
                          {formatCurrencyINR(app.offerLetter.annualSalary)} / annum ({((app.offerLetter.annualSalary || 0) / 100000).toFixed(1)} LPA)
                        </h4>
                        <p className="text-[11px] text-slate-600">
                          Joining Date: {formatDateIST(app.offerLetter.startDate)} • Sent {formatDateIST(app.offerLetter.sentAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedOfferApp(app)}
                        className="px-3.5 py-1.5 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold rounded-xl transition flex items-center gap-1.5"
                      >
                        <FileCheck className="w-3.5 h-3.5" />
                        <span>View Offer</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadOfferLetterFile(
                            app.offerLetter.html,
                            'Candidate',
                            app.offerLetter.jobTitle || job.title
                          )
                        }
                        className="px-3.5 py-1.5 bg-white hover:bg-slate-50 text-emerald-700 border border-emerald-300 font-bold rounded-xl transition flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Expanded Details: Timeline History & Scheduled Interview */}
                {isExpanded && (
                  <div className="p-6 border-t border-slate-100 space-y-4 bg-white text-xs">
                    {/* Scheduled Interview details if present */}
                    {app.interview && (
                      <div className="p-4 rounded-2xl bg-[#cfecf7]/30 border border-[#a0d9ef] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-extrabold uppercase text-[#1c96c5]">
                            Scheduled Interview
                          </span>
                          <h4 className="font-bold text-slate-900 mt-0.5">{app.interview.round}</h4>
                          <p className="text-slate-600 text-[11px] mt-0.5">
                            {formatDateIST(app.interview.date)} at {app.interview.time} ({app.interview.interviewType})
                          </p>
                        </div>
                        {app.interview.meetingLink && (
                          <a
                            href={app.interview.meetingLink}
                            target="_blank"
                            rel="noreferrer"
                            className="px-4 py-2 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold rounded-xl transition"
                          >
                            Launch Interview Link
                          </a>
                        )}
                      </div>
                    )}

                    {/* Recruiter Notes / Comments */}
                    {app.recruiterNotes && (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                        <span className="font-bold text-slate-700 block mb-0.5">Recruiter Feedback Note:</span>
                        <p className="text-slate-600">{app.recruiterNotes}</p>
                      </div>
                    )}

                    {/* History Log */}
                    {app.statusHistory && app.statusHistory.length > 0 && (
                      <div>
                        <h5 className="font-bold text-slate-800 mb-2">Application Timeline:</h5>
                        <ul className="space-y-2">
                          {app.statusHistory.map((h, hIdx) => (
                            <li key={hIdx} className="flex items-start gap-2 text-[11px] text-slate-600">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#20a7db] mt-1.5 shrink-0" />
                              <div>
                                <span className="font-bold text-slate-800">{h.status}</span>
                                <span className="text-slate-400 mx-1.5">
                                  {formatDateIST(h.updatedAt)}
                                </span>
                                {h.comment && <p className="text-slate-500 mt-0.5">{h.comment}</p>}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Candidate Offer Letter View Modal */}
      {selectedOfferApp?.offerLetter && (
        <Modal
          isOpen={!!selectedOfferApp}
          onClose={() => setSelectedOfferApp(null)}
          title={`Offer Letter — ${selectedOfferApp.offerLetter.jobTitle}`}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-4 text-xs">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-slate-800">
              <div className="flex items-center justify-between border-b-2 border-[#20a7db] pb-3">
                <div>
                  <h2 className="text-lg font-extrabold text-[#1c96c5]">
                    {selectedOfferApp.offerLetter.companyName}
                  </h2>
                  <p className="text-[11px] text-slate-500">Official Letter of Employment Offer</p>
                </div>
                <div className="text-right text-[11px] text-slate-500">
                  <p className="font-bold">Date: {selectedOfferApp.offerLetter.issueDate}</p>
                  <p>Ref: {selectedOfferApp.offerLetter.referenceId}</p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="px-4 py-2 font-bold text-slate-600 w-1/3">Role</td>
                      <td className="px-4 py-2 font-bold text-slate-900">
                        {selectedOfferApp.offerLetter.jobTitle}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2 font-bold text-slate-600">Employment Type & Location</td>
                      <td className="px-4 py-2">
                        {selectedOfferApp.offerLetter.jobType} • {selectedOfferApp.offerLetter.location}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2 font-bold text-slate-600">Annual CTC</td>
                      <td className="px-4 py-2 font-extrabold text-emerald-700">
                        {formatCurrencyINR(selectedOfferApp.offerLetter.annualSalary)} / annum (
                        {((selectedOfferApp.offerLetter.annualSalary || 0) / 100000).toFixed(1)} LPA)
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2 font-bold text-slate-600">Target Joining Date</td>
                      <td className="px-4 py-2 font-bold">
                        {formatDateIST(selectedOfferApp.offerLetter.startDate)}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2 font-bold text-slate-600">Hiring Contact</td>
                      <td className="px-4 py-2">
                        {selectedOfferApp.offerLetter.recruiterName} (
                        {selectedOfferApp.offerLetter.recruiterEmail})
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {selectedOfferApp.offerLetter.specialConditions && (
                <div className="p-3 bg-slate-50 border-l-4 border-[#20a7db] rounded-r-xl text-[11px] text-slate-700">
                  <span className="font-bold block text-slate-900 mb-0.5">
                    Additional Terms &amp; Conditions:
                  </span>
                  <p>{selectedOfferApp.offerLetter.specialConditions}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadOfferLetterFile(
                    selectedOfferApp.offerLetter.html,
                    'Candidate',
                    selectedOfferApp.offerLetter.jobTitle
                  )
                }
                className="px-4 py-2 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold rounded-xl transition flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>Download Offer Letter</span>
              </button>
              <button
                type="button"
                onClick={() => printOfferLetterHTML(selectedOfferApp.offerLetter.html)}
                className="px-4 py-2 bg-[#cfecf7]/70 hover:bg-[#cfecf7] text-[#16546e] border border-[#a0d9ef] font-bold rounded-xl transition flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
