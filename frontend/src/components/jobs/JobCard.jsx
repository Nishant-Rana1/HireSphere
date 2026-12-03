import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  MapPin,
  Briefcase,
  Calendar,
  Building2,
  ArrowRight,
  IndianRupee,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatSalary, formatDateIST } from '../../utils/formatters';

export default function JobCard({ job }) {
  const company = job.companyId || {};
  const salaryString = formatSalary(job.salaryRange);

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#62c1e5] hover:shadow-lg hover:shadow-[#cfecf7]/50 transition-all duration-200">
      <div className="flex items-start justify-between gap-4">
        {/* Company Icon & Basic info */}
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#cfecf7]/40 border border-[#a0d9ef]/60 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5 text-[#20a7db]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">{company.name || 'Verified Employer'}</span>
              {company.verificationStatus === 'approved' && (
                <span className="inline-flex items-center text-[10px] font-bold text-teal-800 bg-teal-50 px-1.5 py-0.2 rounded border border-teal-200">
                  Verified
                </span>
              )}
            </div>
            <Link
              to={`/jobs/${job._id}`}
              className="font-bold text-slate-900 group-hover:text-[#20a7db] transition text-base block mt-0.5"
            >
              {job.title}
            </Link>
          </div>
        </div>
      </div>

      {/* Meta tags: Location, Job Type, Salary, Experience */}
      <div className="flex flex-wrap items-center gap-3 mt-4 text-xs text-slate-600">
        <span className="flex items-center gap-1 font-medium">
          <MapPin className="w-3.5 h-3.5 text-[#20a7db]" />
          <span>{job.location}</span>
        </span>
        <span className="text-slate-300">•</span>
        <span className="flex items-center gap-1 font-medium">
          <Briefcase className="w-3.5 h-3.5 text-slate-400" />
          <span>{job.jobType}</span>
        </span>
        <span className="text-slate-300">•</span>
        <span className="flex items-center gap-1 font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-100">
          <span>{salaryString}</span>
        </span>
        <span className="text-slate-300">•</span>
        <span className="text-slate-500">{job.experienceLevel || 'Mid-Level'}</span>
      </div>

      {/* Skills Chips */}
      <div className="flex flex-wrap items-center gap-1.5 mt-4">
        {(job.requiredSkills || []).slice(0, 5).map((skill, idx) => (
          <span
            key={idx}
            className="text-[11px] font-medium bg-slate-50 text-slate-700 px-2.5 py-0.5 rounded-lg border border-slate-200"
          >
            {skill}
          </span>
        ))}
        {(job.requiredSkills || []).length > 5 && (
          <span className="text-[11px] font-medium text-slate-400">
            +{(job.requiredSkills || []).length - 5} more
          </span>
        )}
      </div>

      {/* Footer: Posted Date & Action Link */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-3.5 mt-4">
        <span className="text-[11px] text-slate-400 flex items-center gap-1">
          <Calendar className="w-3 h-3 text-slate-400" />
          <span>Posted {formatDateIST(job.createdAt)}</span>
        </span>

        <Link
          to={`/jobs/${job._id}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] transition"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
        </Link>
      </div>
    </div>
  );
}
