import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Search,
  MapPin,
  Briefcase,
  Users,
  Building2,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  FileCheck,
  ShieldCheck,
  Code,
  Palette,
  Server,
  CheckSquare,
  BarChart2,
  Layout,
  CreditCard,
} from 'lucide-react';
import JobCard from '../components/jobs/JobCard';
import API from '../services/api';
import { INDIAN_LOCATIONS, TOP_INDIAN_COMPANIES } from '../utils/constants';

const categoryIcons = {
  'Software Development': Code,
  'Frontend & UI/UX': Palette,
  'Backend & Cloud': Server,
  'Quality Assurance & Testing': CheckSquare,
  'Data & Analytics': BarChart2,
  'Product Management': Layout,
  'FinTech & Banking IT': CreditCard,
  'Sales & Business Growth': TrendingUp,
};

const POPULAR_CATEGORIES_LIST = [
  { name: 'Software Development', keyword: 'Developer' },
  { name: 'Frontend & UI/UX', keyword: 'Frontend' },
  { name: 'Backend & Cloud', keyword: 'Backend' },
  { name: 'Quality Assurance & Testing', keyword: 'Testing' },
  { name: 'Data & Analytics', keyword: 'Python' },
  { name: 'Product Management', keyword: 'Product' },
];

export default function Home() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const navigate = useNavigate();

  const getPortalLink = () => {
    if (!user) return '/jobs';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'recruiter') return '/recruiter';
    return '/candidate';
  };

  const getPortalLabel = () => {
    if (!user) return 'Explore Jobs';
    if (user.role === 'admin') return 'Open Admin Console';
    if (user.role === 'recruiter') return 'Go to Recruiter Dashboard';
    return 'Go to Candidate Portal';
  };

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await API.get('/jobs?limit=6');
        setFeaturedJobs(res.data.jobs || []);
      } catch (err) {
        console.error('Failed to load featured jobs', err);
      }
    };
    fetchJobs();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.append('keyword', keyword.trim());
    if (location && location !== 'All Locations') params.append('location', location);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-[#cfecf7]/50 via-[#cfecf7]/20 to-white pt-14 pb-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#a0d9ef]/40 text-[#16546e] text-xs font-bold tracking-wide border border-[#a0d9ef]">
              Trusted Indian Recruitment Platform
            </span>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Find Opportunities That Move Your Career Forward
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Explore jobs across India, connect with verified employers, and discover opportunities that match your ambitions.
            </p>

            {/* Structured Indian Job Search Bar */}
            <form
              onSubmit={handleSearch}
              className="mt-8 bg-white p-2.5 rounded-2xl shadow-lg shadow-slate-200/60 border border-slate-200 max-w-3xl mx-auto flex flex-col sm:flex-row gap-2"
            >
              {/* Keyword input */}
              <div className="relative flex-1 flex items-center">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
                <input
                  type="text"
                  placeholder="Job title, skills (e.g. React, Java, QA)..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm text-slate-800 rounded-xl focus:outline-none"
                />
              </div>

              {/* City / Location dropdown */}
              <div className="relative sm:w-56 flex items-center border-t sm:border-t-0 sm:border-l border-slate-200 pt-2 sm:pt-0 sm:pl-2">
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm text-slate-700 bg-white rounded-xl focus:outline-none font-medium"
                >
                  <option value="">Select City / Location</option>
                  {INDIAN_LOCATIONS.filter((l) => l !== 'All Locations').map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
              {/* Search button */}
              <button
                type="submit"
                className="bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold text-xs sm:text-sm px-7 py-2.5 rounded-xl shadow-sm transition flex items-center justify-center gap-1.5 shrink-0"
              >
                <span>Search Jobs</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Popular City Tags */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Popular Tech Hubs:</span>
              {['Chandigarh', 'Mohali', 'Noida', 'Gurugram', 'Bangalore', 'Hyderabad', 'Pune'].map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => {
                    setLocation(city);
                    navigate(`/jobs?location=${city}`);
                  }}
                  className="bg-white hover:bg-[#cfecf7] hover:text-[#16546e] text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200 transition text-xs font-medium"
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Logged-In User Quick Portal Access Banner */}
      {isAuthenticated && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
          <div className="bg-gradient-to-r from-[#cfecf7] via-[#a0d9ef]/30 to-white rounded-2xl p-5 sm:p-6 border border-[#a0d9ef] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-[#20a7db] text-white flex items-center justify-center font-bold shadow-sm">
                <Briefcase className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#16546e] bg-white/80 px-2 py-0.5 rounded-md border border-[#a0d9ef]">
                    {user?.role?.toUpperCase()} ACCOUNT
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                  Welcome back, {user?.name || 'User'}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Access your recruitment dashboard to manage active postings, applications, and scheduled rounds.
                </p>
              </div>
            </div>
            <Link
              to={getPortalLink()}
              className="px-5 py-2.5 bg-[#20a7db] hover:bg-[#1c96c5] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5 shrink-0"
            >
              <span>{getPortalLabel()}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}

      {/* Popular Job Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Popular Job Categories
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Browse openings in high-demand technical and business disciplines
            </p>
          </div>
          <Link
            to="/jobs"
            className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {POPULAR_CATEGORIES_LIST.map((cat) => {
            const Icon = categoryIcons[cat.name] || Code;
            return (
              <button
                key={cat.name}
                onClick={() => navigate(`/jobs?keyword=${cat.keyword}`)}
                className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-[#62c1e5] hover:bg-[#f2fafe] transition text-left group shadow-sm"
              >
                <div className="w-9 h-9 rounded-xl bg-[#cfecf7] text-[#16546e] flex items-center justify-center mb-3 group-hover:bg-[#20a7db] group-hover:text-white transition">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-xs line-clamp-1 group-hover:text-[#20a7db] transition">
                  {cat.name}
                </h3>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Indian Jobs Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Featured Job Openings
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Recent verified positions across Chandigarh, Mohali, NCR, Bangalore & Hyderabad
            </p>
          </div>
          <Link
            to="/jobs"
            className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1"
          >
            <span>View All Open Positions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {featuredJobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      </section>

      {/* Public Visitor Promotional Sections (Hidden when Logged In) */}
      {!isAuthenticated && (
        <>
          {/* How It Works Section */}
          <section className="bg-gradient-to-b from-white to-[#cfecf7]/30 py-12 border-y border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-10 space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  How HireSphere Works
                </h2>
                <p className="text-xs text-slate-500">
                  A straightforward process designed to connect candidates with companies efficiently.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#cfecf7] text-[#16546e] flex items-center justify-center font-extrabold text-sm">
                    1
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">Create Your Profile</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Add your education, work experience, key technical skills, and upload your PDF resume for fast application.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#cfecf7] text-[#16546e] flex items-center justify-center font-extrabold text-sm">
                    2
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">Explore & Apply</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Filter by city, package in LPA, and skills. Apply with a single click using your verified candidate profile.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#cfecf7] text-[#16546e] flex items-center justify-center font-extrabold text-sm">
                    3
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">Track & Interview</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Follow real-time status updates from recruiters, join scheduled video interviews, and receive formal offer letters.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Call to Action Banner */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-[#16546e] text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
              <div className="max-w-xl space-y-2 text-center sm:text-left">
                <h2 className="text-2xl sm:text-3xl font-extrabold">
                  Ready to take the next step in your career?
                </h2>
                <p className="text-slate-300 text-xs sm:text-sm">
                  Join thousands of job seekers finding verified opportunities across top Indian employers.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/register"
                  className="bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl transition shadow"
                >
                  Register for Free
                </Link>
                <Link
                  to="/jobs"
                  className="bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm px-6 py-3 rounded-xl transition border border-white/20"
                >
                  Browse All Jobs
                </Link>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
