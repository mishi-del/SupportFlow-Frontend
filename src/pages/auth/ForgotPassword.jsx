import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowRight, ArrowLeft, Loader2, KeyRound } from 'lucide-react';
import { authApi } from '../../api/authApi';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [devOtpPreview, setDevOtpPreview] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await authApi.forgotPassword(email.trim());

      if (res.devOtpPreview) {
        setDevOtpPreview(res.devOtpPreview);
      }

      setTimeout(() => {
        navigate(`/verify-otp?email=${encodeURIComponent(email.trim())}`);
      }, res.devOtpPreview ? 2500 : 800);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to request OTP. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d2219] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-lime-400/10 blur-[120px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-2xl bg-lime-400 text-[#091c14] flex items-center justify-center font-extrabold shadow-xl shadow-lime-400/25">
            <KeyRound className="w-8 h-8 text-[#091c14]" />
          </div>
        </div>
        <h2 className="mt-4 text-center text-3xl font-black text-white tracking-tight">
          Forgot Password
        </h2>
        <p className="mt-1.5 text-center text-xs text-slate-300">
          Enter your email to receive a 6-digit verification code
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0 relative z-10">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-2xl shadow-black/40 rounded-3xl border border-white/10 space-y-6">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
              {error}
            </div>
          )}

          {devOtpPreview && (
            <div className="p-4 bg-lime-50 border border-lime-200 rounded-2xl text-lime-900 text-xs space-y-1">
              <p className="font-bold">✨ Verification Code Dispatched:</p>
              <p className="font-mono text-base font-extrabold tracking-widest text-lime-700">
                {devOtpPreview}
              </p>
              <p className="text-[11px] text-lime-600">
                Redirecting to verification screen...
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Registered Email Address
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="name@company.com"
                  required
                  className="block w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#123023] focus:bg-white transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold text-[#091c14] bg-lime-400 hover:bg-lime-300 disabled:opacity-50 transition-all shadow-md shadow-lime-400/20 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Send Verification Code</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-slate-500">
            <Link
              to="/login"
              className="inline-flex items-center space-x-1 font-extrabold text-[#1f6c49] hover:text-[#123023]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
