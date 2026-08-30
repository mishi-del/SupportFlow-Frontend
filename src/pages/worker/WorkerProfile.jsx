import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, User, CheckCircle2, Shield, Award, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { workerApi } from '../../api/workerApi';
import { StarRating } from '../../components/common/StarRating';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const WorkerProfile = () => {
  const { user } = useAuth();
  const [reviewsData, setReviewsData] = useState({
    stats: { averageRating: 0, totalReviews: 0, breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } },
    reviews: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setLoading(true);
        const res = await workerApi.getReviews('me');
        setReviewsData({
          stats: res.stats || { averageRating: 0, totalReviews: 0, breakdown: {} },
          reviews: res.reviews || [],
        });
      } catch (err) {
        console.error('Error fetching worker reviews:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, []);

  const stats = reviewsData.stats;
  const total = stats.totalReviews || 0;

  const getPercentage = (count) => {
    if (!total || !count) return 0;
    return Math.round((count / total) * 100);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 text-center sm:text-left">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-primary-700 to-primary-500 text-white font-extrabold text-3xl flex items-center justify-center shadow-lg shadow-primary-500/25">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="space-y-1">
            <div className="flex items-center space-x-2 justify-center sm:justify-start">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {user?.name}
              </h1>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center space-x-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Verified Worker</span>
              </span>
            </div>
            <p className="text-xs text-slate-500">{user?.email}</p>
            <p className="text-[11px] text-slate-400 font-medium pt-1">
              Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center sm:text-right space-y-1 w-full sm:w-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Overall Rating
          </p>
          <div className="flex items-center justify-center sm:justify-end space-x-2">
            <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
            <span className="text-3xl font-extrabold text-slate-900">
              {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '5.0'}
            </span>
          </div>
          <p className="text-xs text-slate-500">{total} customer reviews</p>
        </div>
      </div>

      {/* Ratings Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Score & Stars */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col items-center justify-center text-center space-y-3">
          <Award className="w-10 h-10 text-primary-600" />
          <h3 className="text-3xl font-extrabold text-slate-900">
            {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '5.0'}
            <span className="text-sm font-normal text-slate-400"> / 5.0</span>
          </h3>
          <StarRating rating={stats.averageRating || 5} size="lg" />
          <p className="text-xs text-slate-500 max-w-xs">
            Calculated dynamically from real verified customer ratings.
          </p>
        </div>

        {/* Breakdown Progress Bars */}
        <div className="md:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Rating Distribution
          </h4>
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = stats.breakdown?.[stars] || 0;
            const pct = getPercentage(count);

            return (
              <div key={stars} className="flex items-center space-x-3 text-xs">
                <span className="w-12 font-bold text-slate-700 flex items-center space-x-1">
                  <span>{stars}</span>
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                </span>
                <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-14 text-right font-semibold text-slate-500">
                  {count} ({pct}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Customer Reviews Feed */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            Customer Reviews &amp; Feedback ({reviewsData.reviews.length})
          </h3>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading verified customer reviews..." />
        ) : reviewsData.reviews.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <Star className="w-10 h-10 mx-auto opacity-30 text-amber-400" />
            <p className="text-sm font-semibold">No reviews received yet</p>
            <p className="text-xs text-slate-400">
              When customers rate your resolved requests, their reviews will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 space-y-4">
            {reviewsData.reviews.map((rev) => (
              <div key={rev._id} className="pt-4 first:pt-0 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">
                      {rev.customer?.name?.charAt(0).toUpperCase() || 'C'}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {rev.customer?.name || 'Customer'}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Request: {rev.ticket?.ticketNumber || 'SF-REQ'} -{' '}
                        {rev.ticket?.subject}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-1">
                    <StarRating rating={rev.rating} size="sm" />
                    <span className="text-[10px] text-slate-400">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {rev.comment && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100/80 leading-relaxed">
                    "{rev.comment}"
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
