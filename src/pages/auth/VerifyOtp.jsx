import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight, ArrowLeft, Loader2, RotateCcw } from 'lucide-react';
import { authApi } from '../../api/authApi';

export const VerifyOtp = () => {
  const [searchParams] = useSearchParams();
  const emailParam = searchParams.get('email') || '';

  const [email, setEmail] = useState(emailParam);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const navigate = useNavigate();

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!email || !otp) {
      setError('Please provide your email and 6-digit OTP code');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await authApi.verifyOTP(email.trim(), otp.trim());

      if (res.resetToken) {
        navigate(
          `/reset-password?email=${encodeURIComponent(
            email.trim()
          )}&resetToken=${encodeURIComponent(res.resetToken)}`
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Invalid or expired OTP code. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setError('Please enter your email to resend code');
      return;
    }
    try {
      setResending(true);
      setError('');
      await authApi.forgotPassword(email.trim());
      setFeedback('A new 6-digit verification code has been dispatched.');
      setTimeout(() => setFeedback(''), 5000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend code');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d2219] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-lime-400/10 blur-[120px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-2xl bg-lime-400 text-[#091c14] flex items-center justify-center font-extrabold shadow-xl shadow-lime-400/25">
            <ShieldCheck className="w-8 h-8 text-[#091c14]" />
          </div>
        </div>
        <h2 className="mt-4 text-center text-3xl font-black text-white tracking-tight">
          Verify Security Code
        </h2>
        <p className="mt-1.5 text-center text-xs text-slate-300">
          Enter the 6-digit code dispatched to your registered email
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0 relative z-10">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-2xl shadow-black/40 rounded-3xl border border-white/10 space-y-6">
          {feedback && (
            <div className="p-3.5 bg-lime-50 border border-lime-200 text-lime-900 rounded-xl text-xs font-bold">
              {feedback}
            </div>
          )}

          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                required
                className="block w-full px-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#123023] focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                6-Digit OTP Code
              </label>
              <input
                type="text"
                maxLength="6"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, ''));
                  if (error) setError('');
                }}
                placeholder="123456"
                required
                className="block w-full px-4 py-3 text-center tracking-[0.5em] font-mono text-xl font-extrabold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#123023] focus:bg-white transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length < 6}
              className="w-full mt-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold text-[#091c14] bg-lime-400 hover:bg-lime-300 disabled:opacity-50 transition-all shadow-md shadow-lime-400/20 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Verify &amp; Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
            <Link
              to="/forgot-password"
              className="inline-flex items-center space-x-1 text-slate-500 hover:text-slate-800"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Change Email</span>
            </Link>

            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="inline-flex items-center space-x-1 font-extrabold text-[#1f6c49] hover:text-[#123023]"
            >
              {resending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <>
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Resend Code</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
