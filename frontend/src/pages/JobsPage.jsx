import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Briefcase, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import JobCard from '../components/jobs/JobCard';
import JobFilter from '../components/jobs/JobFilter';
import API from '../services/api';

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    location: searchParams.get('location') || '',
    jobType: searchParams.get('jobType') || 'all',
    experienceLevel: searchParams.get('experienceLevel') || 'all',
    minSalary: searchParams.get('minSalary') || '',
    sortBy: 'newest',
    page: 1,
  });

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.keyword) params.append('keyword', filters.keyword);
      if (filters.location) params.append('location', filters.location);
      if (filters.jobType && filters.jobType !== 'all') params.append('jobType', filters.jobType);
      if (filters.experienceLevel && filters.experienceLevel !== 'all')
        params.append('experienceLevel', filters.experienceLevel);
      if (filters.minSalary) params.append('minSalary', filters.minSalary);
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      params.append('page', filters.page || 1);
      params.append('limit', 8);

      const res = await API.get(`/jobs?${params.toString()}`);
      setJobs(res.data.jobs || []);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.totalPages || 1);
      setCurrentPage(res.data.currentPage || 1);
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const handleReset = () => {
    setFilters({
      keyword: '',
      location: '',
      jobType: 'all',
      experienceLevel: 'all',
      minSalary: '',
      sortBy: 'newest',
      page: 1,
    });
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Discover Opportunities</h1>
          <p className="text-xs text-slate-500 mt-1">
            Showing {total} open positions across verified employers
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="md:hidden flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#20a7db]" />
            <span>Filters</span>
          </button>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Sort:</span>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value, page: 1 })}
              className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#20a7db]"
            >
              <option value="newest">Recently Posted</option>
              <option value="salary-high">Highest Salary</option>
              <option value="salary-low">Lowest Salary</option>
              <option value="deadline">Approaching Deadline</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        {/* Desktop Filter Sidebar */}
        <div className="hidden md:block md:col-span-1">
          <JobFilter filters={filters} setFilters={setFilters} onReset={handleReset} />
        </div>

        {/* Mobile Filter Dropdown */}
        {showMobileFilters && (
          <div className="md:hidden col-span-1 mb-4">
            <JobFilter filters={filters} setFilters={setFilters} onReset={handleReset} />
          </div>
        )}

        {/* Job Listings Column */}
        <div className="md:col-span-3 space-y-4">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-slate-200">
              <div className="w-8 h-8 border-4 border-[#20a7db] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-medium text-slate-500">Searching open positions...</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">No matching jobs found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try loosening your search filters or resetting keywords to explore other openings across Indian tech hubs.
              </p>
              <button
                onClick={handleReset}
                className="mt-2 text-xs font-bold text-[#20a7db] hover:text-[#1c96c5]"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3.5">
                {jobs.map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6">
                  <button
                    disabled={currentPage <= 1}
                    onClick={() => setFilters({ ...filters, page: currentPage - 1 })}
                    className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <span className="text-xs font-semibold text-slate-700 px-3">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    disabled={currentPage >= totalPages}
                    onClick={() => setFilters({ ...filters, page: currentPage + 1 })}
                    className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
