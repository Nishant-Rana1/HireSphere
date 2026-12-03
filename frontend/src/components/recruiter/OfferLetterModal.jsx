import React, { useState, useEffect } from 'react';
import { Printer, Download, CheckCircle2, AlertCircle, FileCheck, Send } from 'lucide-react';
import Modal from '../common/Modal';
import API from '../../services/api';
import { formatCurrencyINR, formatDateIST } from '../../utils/formatters';

export const downloadOfferLetterFile = (htmlContent, candidateName = 'Candidate', jobTitle = 'Role') => {
  if (!htmlContent) return;
  const safeName = String(candidateName).replace(/[^a-zA-Z0-9_-]+/g, '_');
  const safeRole = String(jobTitle).replace(/[^a-zA-Z0-9_-]+/g, '_');
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Offer_Letter_${safeName}_${safeRole}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const printOfferLetterHTML = (htmlContent) => {
  if (!htmlContent) return;
  const printWin = window.open('', '_blank', 'width=900,height=700');
  if (!printWin) {
    window.print();
    return;
  }
  printWin.document.open();
  printWin.document.write(htmlContent);
  printWin.document.close();
  printWin.focus();
  setTimeout(() => {
    printWin.print();
  }, 250);
};

export default function OfferLetterModal({ isOpen, onClose, application, onOfferSent }) {
  const existingOffer = application?.offerLetter;

  const [annualSalary, setAnnualSalary] = useState(
    existingOffer?.annualSalary || application?.jobId?.salaryRange?.max || 850000
  );
  const [startDate, setStartDate] = useState(
    existingOffer?.startDate ||
      new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [specialConditions, setSpecialConditions] = useState(
    existingOffer?.specialConditions || ''
  );
  const [offerData, setOfferData] = useState(null);
  const [offerHtml, setOfferHtml] = useState('');
  const [sentInfo, setSentInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!application) return;
    const saved = application.offerLetter;
    setAnnualSalary(saved?.annualSalary || application?.jobId?.salaryRange?.max || 850000);
    setStartDate(
      saved?.startDate ||
        new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    );
    setSpecialConditions(saved?.specialConditions || '');
    setError('');
    setSuccessMsg('');

    if (saved && saved.html) {
      setOfferData({
        referenceId: saved.referenceId,
        candidateName: application.candidateId?.name,
        candidateEmail: application.candidateId?.email,
        companyName: saved.companyName,
        jobTitle: saved.jobTitle,
        annualSalary: saved.annualSalary,
        currency: saved.currency || 'INR',
        startDate: saved.startDate,
        location: saved.location,
        jobType: saved.jobType,
        specialConditions: saved.specialConditions,
        recruiterName: saved.recruiterName,
        recruiterEmail: saved.recruiterEmail,
        issueDate: saved.issueDate,
      });
      setOfferHtml(saved.html);
      setSentInfo(saved.sentToCandidate ? { sentAt: saved.sentAt } : null);
    } else {
      setOfferData(null);
      setOfferHtml('');
      setSentInfo(null);
    }
  }, [application]);

  const handleGenerate = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccessMsg('');
      const res = await API.post('/analytics/offer-letter', {
        applicationId: application._id,
        annualSalary: Number(annualSalary),
        startDate,
        specialConditions,
      });
      setOfferData(res.data.offerData);
      setOfferHtml(res.data.html);
      setSuccessMsg('Offer letter preview generated and saved.');
      if (onOfferSent) onOfferSent();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate offer letter.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOffer = async () => {
    try {
      setSending(true);
      setError('');
      setSuccessMsg('');
      const res = await API.post('/analytics/offer-letter/send', {
        applicationId: application._id,
        annualSalary: Number(annualSalary),
        startDate,
        specialConditions,
      });
      setOfferData(res.data.offerData);
      setOfferHtml(res.data.html);
      setSentInfo({ sentAt: res.data.offerLetter?.sentAt || new Date().toISOString() });
      setSuccessMsg(res.data.message || 'Offer letter sent to candidate successfully!');
      if (onOfferSent) onOfferSent();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send offer letter to candidate.');
    } finally {
      setSending(false);
    }
  };

  if (!application) return null;

  const candidate = application.candidateId || {};

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Offer Letter — ${candidate.name || 'Candidate'}`}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-5 text-xs">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {sentInfo && (
          <div className="p-3 bg-[#cfecf7]/50 border border-[#a0d9ef] text-[#16546e] rounded-xl flex items-center justify-between gap-2">
            <span className="font-bold flex items-center gap-1.5">
              <Send className="w-3.5 h-3.5 text-[#20a7db]" />
              Offer Letter Sent to {candidate.name}
            </span>
            <span className="text-[11px] font-semibold">
              Sent on {formatDateIST(sentInfo.sentAt)}
            </span>
          </div>
        )}

        {/* Inputs Strip */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Annual CTC Package (₹ INR)</label>
              <input
                type="number"
                step="25000"
                value={annualSalary}
                onChange={(e) => setAnnualSalary(e.target.value)}
                placeholder="850000"
                className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db] font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Anticipated Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
              />
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading || sending}
              className="w-full py-2 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <FileCheck className="w-4 h-4" />
              )}
              <span>{offerData ? 'Update Preview' : 'Generate Preview'}</span>
            </button>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700">Additional Terms / Special Conditions (Optional)</label>
            <textarea
              rows={2}
              value={specialConditions}
              onChange={(e) => setSpecialConditions(e.target.value)}
              placeholder="e.g. 3-month probation period, hybrid work schedule (3 days/week onsite)..."
              className="w-full p-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
            />
          </div>
        </div>

        {/* Rendered Offer Letter Paper */}
        {offerData ? (
          <div className="space-y-4">
            <div
              id="printable-offer-letter"
              className="bg-white border-2 border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5 text-slate-800"
            >
              {/* Header Letterhead */}
              <div className="flex items-center justify-between border-b-2 border-[#20a7db] pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#1c96c5]">{offerData.companyName}</h2>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Official Letter of Employment Offer
                  </span>
                </div>
                <div className="text-right text-[11px] text-slate-500">
                  <p className="font-bold">Date: {offerData.issueDate || formatDateIST(new Date())}</p>
                  <p>Ref: {offerData.referenceId || `HS-OFFER-${application._id.slice(-6).toUpperCase()}`}</p>
                </div>
              </div>

              {/* Status Pill */}
              <div>
                <span className="bg-[#cfecf7]/50 text-[#1c96c5] border border-[#a0d9ef] px-3 py-1 rounded-full text-[11px] font-bold">
                  CONFIDENTIAL &amp; OFFICIAL OFFER
                </span>
              </div>

              <div className="space-y-3 leading-relaxed text-xs">
                <p>
                  Dear <strong>{offerData.candidateName}</strong>
                  {offerData.candidateEmail ? ` (${offerData.candidateEmail})` : ''},
                </p>
                <p>
                  On behalf of <strong>{offerData.companyName}</strong>, we are pleased to extend an official offer of employment for the position of <strong>{offerData.jobTitle}</strong>. Following our recruitment evaluations and interview rounds, your background, skills, and values emerged as an outstanding match for our team.
                </p>
              </div>

              {/* Offer Details Table */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="px-4 py-2.5 font-bold text-slate-600 w-1/3">Position Title</td>
                      <td className="px-4 py-2.5 font-bold text-slate-900">{offerData.jobTitle}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-bold text-slate-600">Employment Format</td>
                      <td className="px-4 py-2.5 text-slate-800">{offerData.jobType} • {offerData.location}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-bold text-slate-600">Annual Total Compensation (CTC)</td>
                      <td className="px-4 py-2.5 font-extrabold text-emerald-700 text-sm">
                        {formatCurrencyINR(offerData.annualSalary)} / year ({((offerData.annualSalary || 0) / 100000).toFixed(1)} LPA)
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-bold text-slate-600">Anticipated Joining Date</td>
                      <td className="px-4 py-2.5 font-bold text-slate-900">{formatDateIST(offerData.startDate)}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-bold text-slate-600">Reporting Recruiter</td>
                      <td className="px-4 py-2.5 text-slate-800">
                        {offerData.recruiterName} ({offerData.recruiterEmail})
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {offerData.specialConditions && (
                <div className="p-3.5 bg-slate-50 border-l-4 border-[#20a7db] rounded-r-xl text-[11px] text-slate-700">
                  <span className="font-bold block text-slate-900 mb-0.5">Additional Terms &amp; Conditions:</span>
                  <p>{offerData.specialConditions}</p>
                </div>
              )}

              <p className="text-[11px] text-slate-500 leading-relaxed">
                This offer is subject to standard employment verification checks. Please sign and return a copy of this agreement to confirm your acceptance.
              </p>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-8 pt-6 border-t border-dashed border-slate-300">
                <div className="space-y-1">
                  <div className="h-10 border-b border-slate-400"></div>
                  <p className="font-bold text-slate-800">{offerData.recruiterName}</p>
                  <p className="text-[10px] text-slate-400">{offerData.companyName} Talent Acquisition</p>
                </div>
                <div className="space-y-1">
                  <div className="h-10 border-b border-slate-400"></div>
                  <p className="font-bold text-slate-800">{offerData.candidateName}</p>
                  <p className="text-[10px] text-slate-400">Candidate Acceptance Signature</p>
                </div>
              </div>
            </div>

            {/* Download, Print & Send Action Controls */}
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() =>
                  downloadOfferLetterFile(offerHtml, offerData.candidateName, offerData.jobTitle)
                }
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>Download Offer Letter</span>
              </button>

              <button
                type="button"
                onClick={() => printOfferLetterHTML(offerHtml)}
                className="px-4 py-2 bg-[#cfecf7]/70 hover:bg-[#cfecf7] text-[#16546e] border border-[#a0d9ef] font-bold rounded-xl transition flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF</span>
              </button>

              <button
                type="button"
                onClick={handleSendOffer}
                disabled={sending || loading}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition flex items-center gap-1.5 disabled:opacity-50"
              >
                {sending ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>{sentInfo ? 'Resend Offer to Candidate' : 'Send Offer to Candidate'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-slate-400">
            Click &ldquo;Generate Preview&rdquo; above to build and send the customized offer letter.
          </div>
        )}
      </div>
    </Modal>
  );
}
