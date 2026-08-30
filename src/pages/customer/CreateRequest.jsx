import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Send,
  Loader2,
  FileText,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { ticketApi } from '../../api/ticketApi';
import { PriorityBadge, CategoryBadge } from '../../components/common/Badge';

export const CreateRequest = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    category: '',
    priority: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Live client-side preview of deterministic AI triage
  const [aiPreview, setAiPreview] = useState(null);

  useEffect(() => {
    const text = `${formData.subject} ${formData.description}`.toLowerCase();
    if (text.trim().length > 5) {
      let cat = 'General Inquiry';
      if (
        text.includes('password') ||
        text.includes('login') ||
        text.includes('2fa') ||
        text.includes('account') ||
        text.includes('access')
      ) {
        cat = 'Account & Security';
      } else if (
        text.includes('invoice') ||
        text.includes('billing') ||
        text.includes('payment') ||
        text.includes('charge') ||
        text.includes('refund')
      ) {
        cat = 'Billing & Payments';
      } else if (
        text.includes('wifi') ||
        text.includes('vpn') ||
        text.includes('network') ||
        text.includes('dns') ||
        text.includes('slow')
      ) {
        cat = 'Network & Connectivity';
      } else if (
        text.includes('printer') ||
        text.includes('monitor') ||
        text.includes('screen') ||
        text.includes('laptop') ||
        text.includes('hardware')
      ) {
        cat = 'Hardware & Equipment';
      } else if (
        text.includes('bug') ||
        text.includes('error') ||
        text.includes('crash') ||
        text.includes('failed') ||
        text.includes('exception')
      ) {
        cat = 'Technical Support';
      }

      let prio = 'Medium';
      if (
        text.includes('production down') ||
        text.includes('emergency') ||
        text.includes('outage') ||
        text.includes('breach') ||
        text.includes('data loss')
      ) {
        prio = 'Critical';
      } else if (
        text.includes('urgent') ||
        text.includes('asap') ||
        text.includes('blocking') ||
        text.includes('deadline')
      ) {
        prio = 'Urgent';
      } else if (
        text.includes('important') ||
        text.includes('broken') ||
        text.includes('cannot work')
      ) {
        prio = 'High';
      } else if (
        text.includes('typo') ||
        text.includes('minor') ||
        text.includes('question') ||
        text.includes('suggestion')
      ) {
        prio = 'Low';
      }

      setAiPreview({
        category: cat,
        priority: prio,
        confidence: 0.92,
      });
    } else {
      setAiPreview(null);
    }
  }, [formData.subject, formData.description]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.subject.trim() || !formData.description.trim()) {
      setError('Please provide both subject and description for your request');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await ticketApi.createTicket(formData);
      if (res.ticket?._id) {
        navigate(`/customer/requests/${res.ticket._id}`);
      } else {
        navigate('/customer/dashboard');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to submit request. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Link
          to="/customer/dashboard"
          className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Create Service / Support Request
          </h1>
          <p className="text-xs text-slate-500">
            Provide details of your issue to automatically route to an available support worker.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Card */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Subject */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Request Subject <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="e.g. Cannot process credit card invoice on billing page"
                maxLength={200}
                required
                className="w-full px-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all font-medium"
              />
            </div>

            {/* Category Override */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Category (Optional)
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all text-slate-700"
              >
                <option value="">Auto-Detect via AI Triage (Recommended)</option>
                <option value="Technical Support">Technical Support</option>
                <option value="Billing & Payments">Billing & Payments</option>
                <option value="Account & Security">Account & Security</option>
                <option value="Hardware & Equipment">Hardware & Equipment</option>
                <option value="Network & Connectivity">Network & Connectivity</option>
                <option value="Feature Request">Feature Request</option>
                <option value="General Inquiry">General Inquiry</option>
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Detailed Problem Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                name="description"
                rows="6"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe what happened, error codes or messages, steps to reproduce, and impact on your workflow..."
                required
                className="w-full px-4 py-3 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all leading-relaxed"
              />
            </div>

            {/* Submit Button */}
            <div className="flex items-center justify-end space-x-3 pt-2">
              <Link
                to="/customer/dashboard"
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-primary-500/25 flex items-center space-x-2 transition-all"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Submit Request</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* AI Triage Live Insights Card */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-3xl p-6 text-white shadow-xl space-y-4">
            <div className="flex items-center space-x-2 text-purple-200">
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
              <h3 className="font-extrabold text-sm tracking-tight text-white">
                Live AI Triage Preview
              </h3>
            </div>
            <p className="text-[11px] text-purple-200/90 leading-relaxed">
              SupportFlow's deterministic local heuristic engine analyzes your description in real time to categorize and assign triage priority.
            </p>

            {aiPreview ? (
              <div className="space-y-3 pt-3 border-t border-purple-700/50">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-purple-300 font-medium">Predicted Category:</span>
                  <span className="font-bold text-white bg-purple-800/80 px-2 py-0.5 rounded-md border border-purple-600/50">
                    {formData.category || aiPreview.category}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-purple-300 font-medium">Assessed Priority:</span>
                  <PriorityBadge priority={aiPreview.priority} />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-purple-300 font-medium">Triage Confidence:</span>
                  <span className="font-mono font-bold text-emerald-300">
                    {Math.round(aiPreview.confidence * 100)}%
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-purple-300/60 text-xs italic">
                Type a subject and description to see live AI triage insights.
              </div>
            )}
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs text-slate-600 space-y-2">
            <div className="flex items-center space-x-1.5 font-bold text-slate-800">
              <HelpCircle className="w-4 h-4 text-primary-600" />
              <span>What happens next?</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              1. Your request will enter the <strong>Available Pool</strong> with status <em>Pending</em>.
              <br />
              2. A qualified support worker will accept the request and open a direct chat.
              <br />
              3. Once resolved, you can provide a 5-star review!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
