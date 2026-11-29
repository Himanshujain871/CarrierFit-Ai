/**
 * client/src/pages/DashboardPage.jsx
 * Overview dashboard with quick actions, recent activity, and stats.
 */
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Upload,
  BarChart3,
  MessageSquareMore,
  Lightbulb,
  FileText,
  ArrowRight,
  TrendingUp,
  Clock,
  FileCheck,
} from 'lucide-react';
import useAuthStore from '@/store/authStore';
import useThemeStore from '@/store/themeStore';
import { cn, formatDate } from '@/lib/utils';
import { CardSkeleton } from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/axios';

const QUICK_ACTIONS = [
  { to: '/upload', icon: Upload, label: 'Upload Resume', desc: 'Upload and parse a new resume', color: 'from-brand-500 to-brand-600' },
  { to: '/analysis', icon: BarChart3, label: 'ATS Analysis', desc: 'Analyze resume for job match', color: 'from-blue-500 to-cyan-500' },
  { to: '/interview', icon: MessageSquareMore, label: 'Interview Prep', desc: 'Generate interview questions', color: 'from-violet-500 to-purple-500' },
  { to: '/suggestions', icon: Lightbulb, label: 'Get Suggestions', desc: 'Improve resume sections', color: 'from-amber-500 to-orange-500' },
  { to: '/resume-builder', icon: FileText, label: 'Resume Builder', desc: 'Generate tailored resume', color: 'from-emerald-500 to-teal-500' },
];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { isDark } = useThemeStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentResumes, setRecentResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [resumeRes, analysisRes, interviewRes] = await Promise.allSettled([
          api.get('/resume?limit=5'),
          api.get('/analysis/history/all?limit=5'),
          api.get('/interview/history?limit=5'),
        ]);

        setRecentResumes(
          resumeRes.status === 'fulfilled' ? resumeRes.value.data.data : []
        );

        setStats({
          resumes: resumeRes.status === 'fulfilled' ? resumeRes.value.data.pagination?.total || 0 : 0,
          analyses: analysisRes.status === 'fulfilled' ? analysisRes.value.data.pagination?.total || 0 : 0,
          interviews: interviewRes.status === 'fulfilled' ? interviewRes.value.data.pagination?.total || 0 : 0,
        });
      } catch {
        // Silently fail — dashboard is non-critical
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Greeting */}
      <div>
        <h1 className={cn('text-2xl sm:text-3xl font-bold', isDark ? 'text-slate-100' : 'text-slate-900')}>
          Welcome back, <span className="gradient-text">{firstName}</span> 👋
        </h1>
        <p className={cn('text-sm mt-1.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
          Here&apos;s a quick overview of your career progress.
        </p>
      </div>

      {/* Stats cards */}
      {!loading && stats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Resumes', value: stats.resumes, icon: FileCheck, color: 'text-brand-400' },
            { label: 'Analyses', value: stats.analyses, icon: TrendingUp, color: 'text-emerald-400' },
            { label: 'Interview Sets', value: stats.interviews, icon: Clock, color: 'text-violet-400' },
          ].map((s) => (
            <div key={s.label} className="glass-card p-5 flex items-center gap-4">
              <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center', isDark ? 'bg-slate-700/60' : 'bg-slate-100')}>
                <s.icon size={20} className={s.color} />
              </div>
              <div>
                <p className={cn('text-2xl font-bold', isDark ? 'text-slate-100' : 'text-slate-900')}>
                  {s.value}
                </p>
                <p className={cn('text-xs font-medium', isDark ? 'text-slate-400' : 'text-slate-500')}>
                  {s.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="section-title mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className={cn(
                'glass-card p-5 flex items-center gap-4 card-hover group',
                isDark ? 'hover:border-brand-500/30' : 'hover:border-brand-300'
              )}
            >
              <div className={cn(
                'w-11 h-11 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0',
                'group-hover:scale-110 transition-transform',
                action.color
              )}>
                <action.icon size={20} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className={cn('text-sm font-semibold', isDark ? 'text-slate-200' : 'text-slate-700')}>
                  {action.label}
                </p>
                <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>
                  {action.desc}
                </p>
              </div>
              <ArrowRight size={16} className={cn('opacity-0 group-hover:opacity-100 transition-opacity', isDark ? 'text-slate-400' : 'text-slate-500')} />
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Resumes */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Recent Resumes</h2>
          {recentResumes.length > 0 && (
            <Link to="/history" className={cn('text-xs font-medium hover:underline', isDark ? 'text-brand-400' : 'text-brand-600')}>
              View all →
            </Link>
          )}
        </div>

        {loading ? (
          <div className="grid gap-3">
            {[1, 2, 3].map((i) => <CardSkeleton key={i} />)}
          </div>
        ) : recentResumes.length === 0 ? (
          <EmptyState
            icon={Upload}
            title="No resumes yet"
            description="Upload your first resume to get started with AI-powered analysis."
            action={() => navigate('/upload')}
            actionLabel="Upload Resume"
          />
        ) : (
          <div className="grid gap-3">
            {recentResumes.map((resume) => (
              <Link
                key={resume._id}
                to={`/analysis`}
                className={cn(
                  'glass-card p-4 flex items-center gap-4 card-hover',
                  isDark ? 'hover:border-brand-500/20' : 'hover:border-brand-300'
                )}
              >
                <div className={cn(
                  'w-10 h-10 rounded-lg flex items-center justify-center',
                  isDark ? 'bg-slate-700' : 'bg-slate-100'
                )}>
                  <FileText size={18} className={isDark ? 'text-brand-400' : 'text-brand-600'} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn('text-sm font-semibold truncate', isDark ? 'text-slate-200' : 'text-slate-700')}>
                    {resume.label || resume.originalName}
                  </p>
                  <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>
                    {resume.fileType?.toUpperCase()} · {formatDate(resume.createdAt)}
                  </p>
                </div>
                <span className={cn(
                  'text-xs font-medium px-2 py-1 rounded-full',
                  resume.parseStatus === 'success'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : resume.parseStatus === 'failed'
                      ? 'bg-red-500/15 text-red-400'
                      : 'bg-amber-500/15 text-amber-400'
                )}>
                  {resume.parseStatus === 'success' ? 'Parsed' : resume.parseStatus === 'failed' ? 'Failed' : 'Pending'}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
