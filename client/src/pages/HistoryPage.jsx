/**
 * client/src/pages/HistoryPage.jsx
 * Unified history timeline across ATS Analyses, Interview Prep, Resume Suggestions, and Tailored Resumes.
 */
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  History,
  BarChart3,
  MessageSquareMore,
  Lightbulb,
  FileText,
  Search,
  Trash2,
  ArrowRight,
  Calendar,
  Sparkles,
  ExternalLink,
  Download,
} from 'lucide-react';
import toast from 'react-hot-toast';
import useThemeStore from '@/store/themeStore';
import { cn, formatDate } from '@/lib/utils';
import { PageLoader } from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/axios';

const TABS = [
  { id: 'all', label: 'All Activities', icon: History },
  { id: 'analysis', label: 'ATS Analyses', icon: BarChart3 },
  { id: 'interview', label: 'Interview Prep', icon: MessageSquareMore },
  { id: 'suggestions', label: 'Suggestions', icon: Lightbulb },
  { id: 'resumes', label: 'Tailored Resumes', icon: FileText },
];

export default function HistoryPage() {
  const { isDark } = useThemeStore();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Module data
  const [analyses, setAnalyses] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [tailoredResumes, setTailoredResumes] = useState([]);

  useEffect(() => {
    fetchAllHistory();
  }, []);

  const fetchAllHistory = async () => {
    try {
      setLoading(true);
      const [anRes, inRes, suRes, trRes] = await Promise.allSettled([
        api.get('/analysis/history/all?limit=50'),
        api.get('/interview/history?limit=50'),
        api.get('/suggestions/history/all?limit=50'),
        api.get('/generate-resume/history/all?limit=50'),
      ]);

      if (anRes.status === 'fulfilled') setAnalyses(anRes.value.data.data || []);
      if (inRes.status === 'fulfilled') setInterviews(inRes.value.data.data || []);
      if (suRes.status === 'fulfilled') setSuggestions(suRes.value.data.data || []);
      if (trRes.status === 'fulfilled') setTailoredResumes(trRes.value.data.data || []);
    } catch (err) {
      toast.error('Failed to load history data.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (type, id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this record?')) return;

    try {
      if (type === 'analysis') {
        await api.delete(`/analysis/${id}`);
        setAnalyses((prev) => prev.filter((item) => item._id !== id));
      } else if (type === 'interview') {
        await api.delete(`/interview/${id}`);
        setInterviews((prev) => prev.filter((item) => item._id !== id));
      } else if (type === 'suggestions') {
        await api.delete(`/suggestions/${id}`);
        setSuggestions((prev) => prev.filter((item) => item._id !== id));
      } else if (type === 'resumes') {
        await api.delete(`/generate-resume/${id}`);
        setTailoredResumes((prev) => prev.filter((item) => item._id !== id));
      }
      toast.success('Record deleted.');
    } catch (err) {
      toast.error(err.message || 'Failed to delete record.');
    }
  };

  // Compile unified items
  const compiledItems = [
    ...analyses.map((item) => ({
      ...item,
      type: 'analysis',
      title: `${item.targetRole} ATS Analysis`,
      link: `/analysis/${item._id}`,
      icon: BarChart3,
      badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      tag: `${item.overallScore || 0}% ATS Match`,
    })),
    ...interviews.map((item) => ({
      ...item,
      type: 'interview',
      title: `${item.targetRole} Interview Prep`,
      link: `/interview/${item._id}`,
      icon: MessageSquareMore,
      badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
      tag: `${item.questionCount || 5} Questions`,
    })),
    ...suggestions.map((item) => ({
      ...item,
      type: 'suggestions',
      title: `${item.targetRole || 'Resume'} Improvement Suggestions`,
      link: `/suggestions/${item._id}`,
      icon: Lightbulb,
      badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      tag: `${item.totalSuggestions || 0} Suggestions`,
    })),
    ...tailoredResumes.map((item) => ({
      ...item,
      type: 'resumes',
      title: item.title || `${item.targetRole} Tailored Resume`,
      link: `/resume-builder/${item._id}`,
      icon: FileText,
      badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      tag: `${item.template || 'Modern'} Template`,
    })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Filter by active tab and search term
  const filteredItems = compiledItems.filter((item) => {
    if (activeTab !== 'all' && item.type !== activeTab) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchTitle = (item.title || '').toLowerCase().includes(q);
      const matchRole = (item.targetRole || '').toLowerCase().includes(q);
      return matchTitle || matchRole;
    }
    return true;
  });

  if (loading) return <PageLoader text="Loading your history..." />;

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-500/10 text-brand-400 border border-brand-500/20 mb-3">
          <History size={14} className="text-brand-400" />
          Activity Log
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Your CareerFit History</h1>
        <p className={cn('text-sm mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
          Access and review all your previously generated ATS score breakdowns, mock interview sets, suggestions, and tailored resumes.
        </p>
      </div>

      {/* Tabs & Search Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-none">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const count =
              tab.id === 'all'
                ? compiledItems.length
                : tab.id === 'analysis'
                ? analyses.length
                : tab.id === 'interview'
                ? interviews.length
                : tab.id === 'suggestions'
                ? suggestions.length
                : tailoredResumes.length;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border',
                  activeTab === tab.id
                    ? isDark
                      ? 'bg-brand-500/15 border-brand-500/30 text-brand-400 shadow-sm'
                      : 'bg-brand-50 border-brand-300 text-brand-600 shadow-sm'
                    : isDark
                    ? 'border-slate-800 bg-slate-900/40 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                )}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'text-2xs px-1.5 py-0.2 rounded-full font-bold',
                    activeTab === tab.id
                      ? 'bg-brand-500 text-white'
                      : isDark
                      ? 'bg-slate-800 text-slate-400'
                      : 'bg-slate-200 text-slate-600'
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px]">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by role or title..."
            className={cn(
              'w-full pl-9 pr-4 py-2 text-xs rounded-xl border focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all',
              isDark
                ? 'bg-slate-900/60 border-slate-800 text-slate-100 placeholder:text-slate-500'
                : 'bg-white border-slate-200 text-slate-800 placeholder:text-slate-400'
            )}
          />
        </div>
      </div>

      {/* Items List */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={History}
          title="No Activity Records Found"
          description={
            searchTerm
              ? `No activities match the search filter "${searchTerm}".`
              : 'You haven’t run any analyses or generated resumes yet.'
          }
          action={searchTerm ? () => setSearchTerm('') : () => navigate('/dashboard')}
          actionLabel={searchTerm ? 'Clear Search' : 'Go to Dashboard'}
        />
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={`${item.type}-${item._id}`}
                onClick={() => navigate(item.link)}
                className={cn(
                  'group p-4 md:p-5 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4',
                  isDark
                    ? 'bg-slate-900/50 border-slate-800/80 hover:border-brand-500/40 hover:bg-slate-800/60'
                    : 'bg-white border-slate-200 hover:border-brand-400 hover:shadow-md'
                )}
              >
                <div className="flex items-start sm:items-center gap-3.5">
                  <div
                    className={cn(
                      'p-2.5 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105',
                      item.badgeColor
                    )}
                  >
                    <Icon size={20} />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-sm md:text-base font-semibold group-hover:text-brand-400 transition-colors">
                        {item.title}
                      </h3>
                      <span className={cn('text-2xs px-2 py-0.5 rounded-full font-semibold border', item.badgeColor)}>
                        {item.tag}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar size={13} />
                        {formatDate(item.createdAt)}
                      </span>
                      {item.targetRole && (
                        <span>
                          Role: <span className="font-medium text-slate-300">{item.targetRole}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/40">
                  <button
                    onClick={(e) => handleDelete(item.type, item._id, e)}
                    title="Delete Record"
                    className={cn(
                      'p-2 rounded-lg border transition-colors text-slate-400 hover:text-rose-400 hover:bg-rose-500/10',
                      isDark ? 'border-slate-800 bg-slate-800/60' : 'border-slate-200 bg-slate-100'
                    )}
                  >
                    <Trash2 size={14} />
                  </button>

                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-400 group-hover:translate-x-1 transition-transform">
                    <span>View Result</span>
                    <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
