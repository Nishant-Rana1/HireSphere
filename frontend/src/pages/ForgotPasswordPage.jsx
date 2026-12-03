import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Mail, CheckCircle2, AlertCircle, ArrowLeft, ArrowRight, KeyRound } from 'lucide-react';
import API from '../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [resetToken, setResetToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      const res = await API.post('/auth/forgot-password', { email: email.trim() });
      setSubmitted(true);
      setResetToken(res.data.resetToken || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process password recovery.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#cfecf7]/30 via-white to-slate-50">
      <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-2xl border border-slate-200 shadow-xl shadow-[#cfecf7]/50">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#20a7db] text-white flex items-center justify-center mx-auto shadow-md shadow-[#20a7db]/30">
            <Briefcase className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Forgot Password</h2>
          <p className="text-xs text-slate-500">
            Enter your registered email address to generate a secure password reset link
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {submitted ? (
          <div className="space-y-4 text-center py-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">Recovery Link Ready</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              We generated a password reset link for <span className="font-semibold text-slate-700">{email}</span>. It remains valid for 15 minutes.
            </p>

            {resetToken && (
              <div className="pt-1">
                <Link
                  to={`/reset-password/${resetToken}`}
                  className="w-full py-2.5 px-4 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold text-xs rounded-xl shadow-md shadow-[#20a7db]/20 transition flex items-center justify-center gap-2"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Reset Password Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}

            <div className="pt-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#20a7db]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to Sign In</span>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold text-xs rounded-xl shadow-md shadow-[#20a7db]/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              <span>Generate Recovery Link</span>
            </button>

            <div className="text-center pt-2 text-xs">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 font-bold text-slate-500 hover:text-slate-800"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Sign In</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
