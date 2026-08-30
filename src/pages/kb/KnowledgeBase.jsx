import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Search,
  Eye,
  ThumbsUp,
  ArrowRight,
  HelpCircle,
  Shield,
  CreditCard,
  Wifi,
  HardDrive,
  Cpu,
} from 'lucide-react';
import { kbApi } from '../../api/kbApi';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const CATEGORIES = [
  { key: 'all', label: 'All Articles', icon: BookOpen },
  { key: 'Account', label: 'Account & Security', icon: Shield },
  { key: 'Billing', label: 'Billing & Payments', icon: CreditCard },
  { key: 'Technical Support', label: 'Technical Support', icon: Cpu },
  { key: 'Network', label: 'Network & Connectivity', icon: Wifi },
  { key: 'Hardware', label: 'Hardware & Devices', icon: HardDrive },
  { key: 'General', label: 'General Inquiries', icon: HelpCircle },
];

export const KnowledgeBase = () => {
  const [articles, setArticles] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchArticles = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await kbApi.getArticles({
        category: selectedCategory,
        search: searchQuery,
      });
      setArticles(res.articles || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load Knowledge Base articles');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchArticles();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchArticles]);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Hero Header (Deep Forest Green + Electric Lime Accents) */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#123023] via-[#194632] to-[#123023] text-white rounded-3xl p-8 sm:p-12 shadow-xl border border-[#1a4f38]/60">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold text-lime-300 border border-white/10">
            <BookOpen className="w-3.5 h-3.5 text-lime-400" />
            <span>SupportFlow Help Center</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            How can we help you today?
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            Search our curated Knowledge Base for step-by-step guides, troubleshooting procedures, and frequently asked questions.
          </p>

          {/* Search Bar */}
          <div className="relative pt-2">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles by title, keywords, or issue..."
              className="w-full pl-12 pr-4 py-3.5 bg-white text-slate-900 rounded-2xl text-xs sm:text-sm shadow-lg focus:outline-none focus:ring-4 focus:ring-lime-400/30 placeholder-slate-400 font-medium"
            />
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.key;
          return (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-lime-400 text-[#091c14] shadow-md shadow-lime-400/20'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200/80'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Article Grid */}
      {loading ? (
        <LoadingSpinner text="Searching Knowledge Base..." />
      ) : error ? (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs">
          {error}
        </div>
      ) : articles.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-3">
          <HelpCircle className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No articles found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search terms or selecting a different category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {articles.map((art) => (
            <Link
              key={art._id}
              to={`/kb/${art.slug}`}
              className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-lime-400 transition-all flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {art.category}
                  </span>
                  <div className="flex items-center space-x-3 text-[11px] text-slate-400">
                    <span className="flex items-center space-x-1">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{art.viewCount || 0}</span>
                    </span>
                    <span className="flex items-center space-x-1 text-emerald-600 font-bold">
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{art.helpfulCount || 0}</span>
                    </span>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900 group-hover:text-[#123023] transition-colors">
                  {art.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {art.content}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#1f6c49]">
                <span>Read Full Article</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
