import React, { useState } from 'react';
import { Star, Loader2, MessageSquare, CheckCircle } from 'lucide-react';
import { Modal } from '../common/Modal';
import { StarRating } from '../common/StarRating';
import { ticketApi } from '../../api/ticketApi';

export const ReviewModal = ({
  isOpen,
  onClose,
  ticketId,
  ticketSubject,
  workerName,
  onSuccess = () => {},
}) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating || rating < 1 || rating > 5) {
      setError('Please select a star rating between 1 and 5');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await ticketApi.submitReview(ticketId, {
        rating,
        comment: comment.trim(),
      });
      setSubmitted(true);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to submit review. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Rate Your Service Experience"
      maxWidth="max-w-md"
    >
      {submitted ? (
        <div className="py-8 text-center space-y-3">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto ring-8 ring-emerald-50/50 animate-in zoom-in-75 duration-200">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h4 className="text-lg font-bold text-slate-800">Thank You for Your Feedback!</h4>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Your review and rating have been recorded and shared with{' '}
            <strong className="text-slate-700">{workerName || 'the assigned worker'}</strong>.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <p className="text-xs text-slate-500 mb-1">Service Request:</p>
            <p className="text-sm font-bold text-slate-800 line-clamp-1">{ticketSubject}</p>
            {workerName && (
              <p className="text-xs text-slate-600 mt-0.5">
                Handled by: <span className="font-semibold text-primary-600">{workerName}</span>
              </p>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Star Selection */}
          <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Select Rating
            </p>
            <StarRating
              rating={rating}
              interactive={true}
              onChange={(val) => setRating(val)}
              size="lg"
            />
            <p className="text-xs font-semibold text-amber-600">
              {rating === 5 && 'Outstanding 5-Star Service!'}
              {rating === 4 && 'Very Good Service'}
              {rating === 3 && 'Average Experience'}
              {rating === 2 && 'Below Expectations'}
              {rating === 1 && 'Poor Experience'}
            </p>
          </div>

          {/* Comment text */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Review Comments (Optional)
            </label>
            <textarea
              rows="3"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share how the worker resolved your issue, communication speed, etc..."
              maxLength={1000}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all resize-none"
            />
            <div className="flex justify-end mt-1 text-[11px] text-slate-400">
              {comment.length}/1000
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 rounded-xl shadow-sm shadow-primary-500/20 flex items-center space-x-1.5 transition-all"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Star className="w-3.5 h-3.5 fill-white" />
                  <span>Submit 5-Star Review</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
