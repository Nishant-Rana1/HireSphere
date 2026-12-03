import React, { useState, useEffect } from 'react';
import { Award, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import Modal from '../common/Modal';
import API from '../../services/api';

export default function ScorecardModal({ isOpen, onClose, interview, onFeedbackSubmitted }) {
  const [ratings, setRatings] = useState({
    technicalKnowledge: 25, // max 30
    problemSolving: 20,    // max 25
    communication: 16,     // max 20
    practicalSkills: 12,   // max 15
    confidenceApproach: 8, // max 10
  });

  const [recommendation, setRecommendation] = useState('Hire');
  const [comments, setComments] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Compute total out of 100
  const totalScore =
    (Number(ratings.technicalKnowledge) || 0) +
    (Number(ratings.problemSolving) || 0) +
    (Number(ratings.communication) || 0) +
    (Number(ratings.practicalSkills) || 0) +
    (Number(ratings.confidenceApproach) || 0);

  // If previous feedback exists, fetch it
  useEffect(() => {
    if (isOpen && interview?._id) {
      const loadExisting = async () => {
        try {
          const res = await API.get(`/feedback/interview/${interview._id}`);
          if (res.data.feedback) {
            setRatings(res.data.feedback.ratings || ratings);
            setRecommendation(res.data.feedback.recommendation || 'Hire');
            setComments(res.data.feedback.comments || '');
          }
        } catch (e) {
          // No feedback yet
        }
      };
      loadExisting();
    }
  }, [isOpen, interview]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      await API.post('/feedback', {
        interviewId: interview._id,
        ratings,
        comments,
        recommendation,
      });

      setSuccess(true);
      if (onFeedbackSubmitted) onFeedbackSubmitted();
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit scorecard.');
    } finally {
      setLoading(false);
    }
  };

  if (!interview) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Evaluation Scorecard — ${interview.candidateId?.name || 'Candidate'}`}
      maxWidth="max-w-xl"
    >
      {success ? (
        <div className="py-8 text-center space-y-2">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <h3 className="font-bold text-slate-800 text-sm">Scorecard Recorded!</h3>
          <p className="text-xs text-slate-500">Total Score: {totalScore} / 100 ({recommendation})</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 text-rose-700 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Round Header & Total Score Gauge */}
          <div className="p-4 bg-[#cfecf7]/40 border border-[#a0d9ef] rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-[#1c96c5]">Interview Round</span>
              <h4 className="font-bold text-slate-900 text-sm">{interview.round}</h4>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Calculated Score</span>
              <div className="text-2xl font-extrabold text-[#1c96c5]">
                {totalScore} <span className="text-xs text-slate-400 font-semibold">/ 100</span>
              </div>
            </div>
          </div>

          {/* 5 Core Competencies Scorecard */}
          <div className="space-y-3.5">
            {/* 1. Technical Knowledge (0-30) */}
            <div className="space-y-1">
              <div className="flex justify-between font-bold text-slate-700">
                <span>1. Technical Knowledge & System Architecture</span>
                <span className="text-[#1c96c5]">{ratings.technicalKnowledge} / 30</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                value={ratings.technicalKnowledge}
                onChange={(e) => setRatings({ ...ratings, technicalKnowledge: Number(e.target.value) })}
                className="w-full accent-[#20a7db] cursor-pointer"
              />
            </div>

            {/* 2. Problem Solving (0-25) */}
            <div className="space-y-1">
              <div className="flex justify-between font-bold text-slate-700">
                <span>2. Problem Solving & Algorithmic Logic</span>
                <span className="text-[#1c96c5]">{ratings.problemSolving} / 25</span>
              </div>
              <input
                type="range"
                min="0"
                max="25"
                value={ratings.problemSolving}
                onChange={(e) => setRatings({ ...ratings, problemSolving: Number(e.target.value) })}
                className="w-full accent-[#20a7db] cursor-pointer"
              />
            </div>

            {/* 3. Communication (0-20) */}
            <div className="space-y-1">
              <div className="flex justify-between font-bold text-slate-700">
                <span>3. Communication & Articulation</span>
                <span className="text-[#1c96c5]">{ratings.communication} / 20</span>
              </div>
              <input
                type="range"
                min="0"
                max="20"
                value={ratings.communication}
                onChange={(e) => setRatings({ ...ratings, communication: Number(e.target.value) })}
                className="w-full accent-[#20a7db] cursor-pointer"
              />
            </div>

            {/* 4. Practical Skills (0-15) */}
            <div className="space-y-1">
              <div className="flex justify-between font-bold text-slate-700">
                <span>4. Practical Tooling & Code Quality</span>
                <span className="text-[#1c96c5]">{ratings.practicalSkills} / 15</span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                value={ratings.practicalSkills}
                onChange={(e) => setRatings({ ...ratings, practicalSkills: Number(e.target.value) })}
                className="w-full accent-[#20a7db] cursor-pointer"
              />
            </div>

            {/* 5. Confidence & Approach (0-10) */}
            <div className="space-y-1">
              <div className="flex justify-between font-bold text-slate-700">
                <span>5. Confidence, Cultural Fit & Approach</span>
                <span className="text-[#1c96c5]">{ratings.confidenceApproach} / 10</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={ratings.confidenceApproach}
                onChange={(e) => setRatings({ ...ratings, confidenceApproach: Number(e.target.value) })}
                className="w-full accent-[#20a7db] cursor-pointer"
              />
            </div>
          </div>

          {/* Recommendation */}
          <div className="space-y-1.5 pt-2">
            <label className="font-bold text-slate-700">Final Recommendation</label>
            <div className="grid grid-cols-4 gap-2">
              {['Strong Hire', 'Hire', 'Hold', 'Reject'].map((rec) => (
                <button
                  key={rec}
                  type="button"
                  onClick={() => setRecommendation(rec)}
                  className={`py-2 rounded-xl font-bold transition text-center ${
                    recommendation === rec
                      ? rec === 'Strong Hire' || rec === 'Hire'
                        ? 'bg-emerald-600 text-white'
                        : rec === 'Hold'
                        ? 'bg-amber-500 text-white'
                        : 'bg-rose-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {rec}
                </button>
              ))}
            </div>
          </div>

          {/* Detailed Comments */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700">Evaluator Notes & Observations</label>
            <textarea
              rows={3}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Candidate demonstrated clean logic on modular architecture, optimal performance..."
              className="w-full p-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
            >
              {loading && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              <span>Save Scorecard</span>
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
