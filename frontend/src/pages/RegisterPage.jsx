import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Briefcase, User, Mail, Lock, Building2, Phone, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { registerUser, clearError } from '../redux/slices/authSlice';

export default function RegisterPage() {
  const [role, setRole] = useState('candidate');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [pendingMessage, setPendingMessage] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(
      registerUser({
        name,
        email,
        phone,
        password,
        role,
        companyName: role === 'recruiter' ? companyName : undefined,
      })
    );

    if (!result.error) {
      if (result.payload?.requiresApproval) {
        setPendingMessage(
          result.payload.message ||
            'Your registration request has been submitted successfully. Please wait for admin approval.'
        );
      } else if (role === 'recruiter') {
        navigate('/recruiter');
      } else {
        navigate('/candidate');
      }
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#cfecf7]/30 via-white to-slate-50">
      <div className="max-w-md w-full space-y-6 bg-white p-8 sm:p-10 rounded-2xl border border-slate-200 shadow-xl shadow-[#cfecf7]/50">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#20a7db] text-white flex items-center justify-center mx-auto shadow-md shadow-[#20a7db]/30">
            <Briefcase className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Create your account</h2>
          <p className="text-xs text-slate-500">Join HireSphere to connect with top companies or hire verified talent</p>
        </div>

        {pendingMessage ? (
          <div className="space-y-4 text-center py-3">
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Registration Submitted</h3>
            <p className="text-xs text-slate-600 leading-relaxed bg-emerald-50/70 border border-emerald-200 rounded-xl p-4">
              {pendingMessage}
            </p>
            <Link
              to="/login"
              className="w-full py-2.5 px-4 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold text-xs rounded-xl shadow-md shadow-[#20a7db]/20 transition inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Go to Sign In</span>
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Role Selector Tabs */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setRole('candidate');
                  dispatch(clearError());
                }}
                className={`py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-2 ${
                  role === 'candidate' ? 'bg-[#20a7db] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Job Seeker</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('recruiter');
                  dispatch(clearError());
                }}
                className={`py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-2 ${
                  role === 'recruiter' ? 'bg-[#20a7db] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Employer / Recruiter</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Rohan Verma"
                    className="w-full pl-10 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rohan.verma@example.com"
                    className="w-full pl-10 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Phone Number (Optional)</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-10 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
                  />
                </div>
              </div>

              {role === 'recruiter' && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Company Name</label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Tech Solutions India Pvt Ltd"
                      className="w-full pl-10 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-10 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
                  />
                </div>
              </div>

              {role === 'recruiter' && (
                <p className="text-[11px] text-slate-500 bg-[#cfecf7]/40 border border-[#a0d9ef] rounded-xl px-3 py-2">
                  Recruiter accounts require administrator review before signing in.
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-2.5 px-4 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold text-xs rounded-xl shadow-md shadow-[#20a7db]/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                <span>Create Account</span>
              </button>
            </form>

            <div className="text-center text-xs text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-[#20a7db] hover:text-[#1c96c5]">
                Sign in
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
