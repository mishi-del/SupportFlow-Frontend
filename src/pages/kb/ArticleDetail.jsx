import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Eye,
  ThumbsUp,
  Share2,
  Check,
  ShieldAlert,
} from 'lucide-react';
import { kbApi } from '../../api/kbApi';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const ArticleDetail = () => {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rated, setRated] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await kbApi.getArticleBySlug(slug);
        setArticle(res.article);
      } catch (err) {
        setError(err.response?.data?.message || 'Article not found');
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [slug]);

  const handleRateHelpful = async () => {
    if (rated || !article) return;
    try {
      setRated(true);
      const res = await kbApi.rateHelpful(slug);
      setArticle((prev) => ({ ...prev, helpfulCount: res.helpfulCount }));
    } catch (err) {
      console.error('Error rating article:', err);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  if (loading) {
    return <LoadingSpinner text="Loading article..." />;
  }

  if (error || !article) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-4">
        <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Article Not Found</h2>
        <p className="text-xs text-slate-500">{error || 'Could not find the requested knowledge base guide.'}</p>
        <Link
          to="/kb"
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-primary-600 text-white rounded-xl text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Knowledge Base</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/kb"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-primary-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Help Center</span>
        </Link>

        <button
          onClick={handleShare}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copied ? 'Link Copied!' : 'Share'}</span>
        </button>
      </div>

      {/* Article Content Box */}
      <article className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm space-y-6">
        {/* Category & Metadata */}
        <div className="space-y-3 pb-6 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-primary-50 text-primary-700 border border-primary-100">
              {article.category}
            </span>
          </div>

          <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
            {article.title}
          </h1>

          <div className="flex items-center space-x-4 text-xs text-slate-400">
            <span className="flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Published {new Date(article.createdAt).toLocaleDateString()}</span>
            </span>
            <span className="flex items-center space-x-1">
              <Eye className="w-3.5 h-3.5" />
              <span>{article.viewCount || 0} views</span>
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="prose prose-slate max-w-none text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
          {article.content}
        </div>

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-400">Tags:</span>
            {article.tags.map((tag, i) => (
              <span
                key={i}
                className="text-[11px] font-semibold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Helpful Feedback Box */}
        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <h4 className="text-sm font-bold text-slate-900">Was this article helpful?</h4>
            <p className="text-xs text-slate-500">
              {article.helpfulCount || 0} people found this information helpful
            </p>
          </div>

          <button
            onClick={handleRateHelpful}
            disabled={rated}
            className={`inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all ${
              rated
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm shadow-primary-500/20'
            }`}
          >
            <ThumbsUp className="w-4 h-4" />
            <span>{rated ? 'Thank you for your feedback!' : 'Yes, this helped!'}</span>
          </button>
        </div>
      </article>
    </div>
  );
};
