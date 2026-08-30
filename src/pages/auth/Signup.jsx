import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LifeBuoy,
  User,
  Mail,
  Lock,
  Loader2,
  ArrowRight,
  Clock,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [workerSubmitted, setWorkerSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await signup(formData);

      if (formData.role === 'worker') {
        setWorkerSubmitted(true);
      } else {
        navigate('/customer/dashboard');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (workerSubmitted) {
    return (
      <div className="min-h-screen bg-[#0d2219] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-white/10 p-8 text-center space-y-6">
          <div className="w-16 h-16 bg-lime-100 text-lime-900 rounded-2xl flex items-center justify-center mx-auto ring-8 ring-lime-50">
            <Clock className="w-8 h-8 text-lime-700" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-slate-900">
              Worker Application Submitted!
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Thank you for registering as a SupportFlow Worker,{' '}
              <strong>{formData.name}</strong>. Your application is currently{' '}
              <span className="font-bold text-lime-800">Pending Approval</span>.
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-500 text-left space-y-1">
            <p className="font-bold text-slate-800">Next Steps:</p>
            <p>1. An Administrator will review your registration credentials.</p>
            <p>2. Once approved, you will receive full access to claim requests.</p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold text-[#091c14] bg-lime-400 hover:bg-lime-300 transition-colors w-full shadow-md shadow-lime-400/20"
          >
            <span>Proceed to Login</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d2219] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-lime-400/10 blur-[120px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-2xl bg-lime-400 text-[#091c14] flex items-center justify-center font-extrabold shadow-xl shadow-lime-400/25">
            <LifeBuoy className="w-8 h-8 text-[#091c14]" />
          </div>
        </div>
        <h2 className="mt-4 text-center text-3xl font-black text-white tracking-tight">
          Create Your Account
        </h2>
        <p className="mt-1.5 text-center text-xs text-slate-300">
          Join Support<span className="text-lime-400 font-bold">Flow</span> to manage or request service support
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0 relative z-10">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-2xl shadow-black/40 rounded-3xl border border-white/10 space-y-6">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Full Name
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Alex Taylor"
                  required
                  className="block w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#123023] focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="alex@company.com"
                  required
                  className="block w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#123023] focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Role Dropdown */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Registering As:
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="block w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#123023] focus:bg-white font-semibold text-slate-800 transition-all"
              >
                <option value="customer">Customer (Submit &amp; track service requests)</option>
                <option value="worker">Worker (Handle &amp; resolve service requests)</option>
              </select>
            </div>

            {/* Notice for Worker role */}
            {formData.role === 'worker' ? (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start space-x-2 text-amber-800 text-[11px] leading-relaxed">
                <Clock className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                <span>
                  <strong>Worker Approval Notice:</strong> Worker registrations require
                  Administrator approval before accessing the Worker dashboard.
                </span>
              </div>
            ) : (
              <div className="p-3 bg-lime-50 border border-lime-200 rounded-xl flex items-start space-x-2 text-lime-900 text-[11px] leading-relaxed">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-lime-700" />
                <span>
                  Customer accounts are active immediately after signup.
                </span>
              </div>
            )}

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="At least 6 characters"
                  required
                  className="block w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#123023] focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Confirm Password
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Repeat your password"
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
                  <span>Create {formData.role === 'worker' ? 'Worker' : 'Customer'} Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-slate-500">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-extrabold text-[#1f6c49] hover:text-[#123023]"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
