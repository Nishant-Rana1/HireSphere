import React from 'react';
import { Search, MapPin, Filter, RotateCcw } from 'lucide-react';
import { INDIAN_LOCATIONS } from '../../utils/constants';

export default function JobFilter({ filters, setFilters, onReset }) {
  const jobTypes = ['all', 'Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'];
  const experienceLevels = ['all', 'Entry', 'Mid-Level', 'Senior', 'Lead/Principal'];

  const minLPAValue = filters.minSalary ? Math.round(filters.minSalary / 100000) : 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#20a7db]" />
          <h3 className="font-bold text-slate-900 text-sm">Filter Opportunities</h3>
        </div>
        <button
          onClick={onReset}
          className="text-xs text-slate-500 hover:text-[#20a7db] flex items-center gap-1 font-medium transition"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Keywords */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-700">Search Role or Skills</label>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="e.g. React, MERN, Java, QA..."
            value={filters.keyword || ''}
            onChange={(e) => setFilters({ ...filters, keyword: e.target.value, page: 1 })}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] transition"
          />
        </div>
      </div>

      {/* Location (Indian Cities) */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-700">City / Location</label>
        <div className="relative">
          <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <select
            value={filters.location || ''}
            onChange={(e) => {
              const val = e.target.value === 'All Locations' ? '' : e.target.value;
              setFilters({ ...filters, location: val, page: 1 });
            }}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] bg-white text-slate-700 font-medium"
          >
            {INDIAN_LOCATIONS.map((loc) => (
              <option key={loc} value={loc === 'All Locations' ? '' : loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Job Type */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-700">Employment Type</label>
        <div className="flex flex-wrap gap-1.5">
          {jobTypes.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilters({ ...filters, jobType: type, page: 1 })}
              className={`text-xs px-2.5 py-1 rounded-lg font-medium transition ${
                (filters.jobType || 'all') === type
                  ? 'bg-[#20a7db] text-white font-bold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span className="capitalize">{type}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Experience Level */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-700">Experience Level</label>
        <select
          value={filters.experienceLevel || 'all'}
          onChange={(e) => setFilters({ ...filters, experienceLevel: e.target.value, page: 1 })}
          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] bg-white font-medium text-slate-700"
        >
          {experienceLevels.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl === 'all' ? 'All Experience Levels' : lvl}
            </option>
          ))}
        </select>
      </div>

      {/* Salary Filter in LPA (Indian Rupees) */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <label className="font-bold text-slate-700">Minimum Annual Package</label>
          <span className="font-bold text-[#20a7db]">
            {minLPAValue > 0 ? `₹${minLPAValue} LPA+` : 'Any'}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="2500000"
          step="100000"
          value={filters.minSalary || 0}
          onChange={(e) => setFilters({ ...filters, minSalary: e.target.value, page: 1 })}
          className="w-full accent-[#20a7db] cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-400 font-medium">
          <span>₹0</span>
          <span>₹10 LPA</span>
          <span>₹25+ LPA</span>
        </div>
      </div>
    </div>
  );
}
