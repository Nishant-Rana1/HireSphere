import React from 'react';
import { Sparkles, CheckCircle2, XCircle } from 'lucide-react';

export default function SkillMatchBadge({ score, matchedSkills = [], missingSkills = [], compact = false }) {
  if (score === null || score === undefined) return null;

  const getScoreColor = (val) => {
    if (val >= 80) return { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', ring: 'text-emerald-500' };
    if (val >= 50) return { bg: 'bg-amber-50 text-amber-800 border-amber-200', ring: 'text-amber-500' };
    return { bg: 'bg-slate-50 text-slate-700 border-slate-200', ring: 'text-slate-400' };
  };

  const style = getScoreColor(score);

  if (compact) {
    return (
      <span
        title={`Skill Match: ${score}%`}
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${style.bg}`}
      >
        <Sparkles className="w-3 h-3 text-[#20a7db]" />
        <span>{score}% Match</span>
      </span>
    );
  }

  return (
    <div className={`p-3 rounded-xl border ${style.bg} space-y-2`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-semibold text-sm">
          <Sparkles className="w-4 h-4 text-[#20a7db]" />
          <span>Profile Match: {score}%</span>
        </div>
        <span className="text-xs font-medium text-slate-500">Skills Alignment</span>
      </div>

      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            score >= 80 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-500' : 'bg-slate-400'
          }`}
          style={{ width: `${score}%` }}
        />
      </div>

      {(matchedSkills.length > 0 || missingSkills.length > 0) && (
        <div className="pt-1 text-xs space-y-1.5">
          {matchedSkills.length > 0 && (
            <div className="flex items-start gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex flex-wrap gap-1">
                <span className="font-medium text-slate-600 mr-1">Matched:</span>
                {matchedSkills.map((s, idx) => (
                  <span key={idx} className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded text-[11px]">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {missingSkills.length > 0 && (
            <div className="flex items-start gap-1">
              <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
              <div className="flex flex-wrap gap-1">
                <span className="font-medium text-slate-600 mr-1">Missing:</span>
                {missingSkills.map((s, idx) => (
                  <span key={idx} className="bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded text-[11px]">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
