/**
 * client/src/pages/LandingPage.jsx
 * Public landing page with hero, features, and CTA.
 */
import { Link } from 'react-router-dom';
import {
  Sparkles,
  BarChart3,
  MessageSquareMore,
  Lightbulb,
  FileText,
  ArrowRight,
  CheckCircle2,
  Sun,
  Moon,
} from 'lucide-react';
import useThemeStore from '@/store/themeStore';
import { cn } from '@/lib/utils';

const FEATURES = [
  {
    icon: BarChart3,
    title: 'ATS Resume Analysis',
    desc: 'Get a comprehensive ATS score with section-wise breakdown, keyword matching, and skill gap analysis.',
    color: 'from-blue-500 to-cyan-400',
  },
  {
    icon: MessageSquareMore,
    title: 'Interview Question Generator',
    desc: 'Generate personalized interview questions based on your resume and target role with difficulty levels.',
    color: 'from-brand-500 to-accent-500',
  },
  {
    icon: Lightbulb,
    title: 'Smart Suggestions',
    desc: 'Get actionable improvements for every section — rewrite weak bullet points with before/after previews.',
    color: 'from-amber-500 to-orange-400',
  },
  {
    icon: FileText,
    title: 'AI Resume Builder',
    desc: 'Generate role-tailored, ATS-optimized resumes from your data. Edit live and download as PDF.',
    color: 'from-emerald-500 to-teal-400',
  },
];

const STATS = [
  { value: '95%', label: 'ATS Accuracy' },
  { value: '50+', label: 'Job Roles' },
  { value: '10K+', label: 'Resumes Analyzed' },
  { value: '4.9★', label: 'User Rating' },
];

export default function LandingPage() {
  const { isDark, toggleTheme } = useThemeStore();

  return (
    <div className={cn('min-h-screen', isDark ? 'bg-slate-950' : 'bg-white')}>
      {/* ─── Navbar ────────────────────────────────────────────────── */}
      <nav className={cn(
        'fixed top-0 inset-x-0 z-50 h-16 flex items-center justify-between px-6 lg:px-12',
        'border-b backdrop-blur-xl',
        isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-white/80 border-slate-200'
      )}>
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
            <Sparkles size={18} className="text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">
            <span className="gradient-text">CareerFit</span>{' '}
            <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>AI</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className={cn(
              'p-2 rounded-lg transition-colors',
              isDark ? 'text-slate-400 hover:text-yellow-400 hover:bg-slate-800' : 'text-slate-500 hover:text-amber-500 hover:bg-slate-100'
            )}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link to="/login" className="btn-ghost text-sm">Login</Link>
          <Link to="/register" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      {/* ─── Hero ──────────────────────────────────────────────────── */}
      <section className="relative pt-32 pb-20 px-6 lg:px-12 overflow-hidden">
        {/* Background blobs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-brand-500/10 blur-[120px] animate-float" />
          <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full bg-accent-500/10 blur-[120px] animate-float" style={{ animationDelay: '3s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-emerald-500/5 blur-[100px]" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className={cn(
            'inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-6',
            isDark ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20' : 'bg-brand-50 text-brand-600 border border-brand-200'
          )}>
            <Sparkles size={14} /> AI-Powered Career Assistant
          </div>

          <h1 className={cn(
            'text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]',
            isDark ? 'text-slate-100' : 'text-slate-900'
          )}>
            Land Your Dream Job with{' '}
            <span className="gradient-text">AI-Powered</span>{' '}
            Resume Intelligence
          </h1>

          <p className={cn(
            'text-lg sm:text-xl mt-6 max-w-2xl mx-auto leading-relaxed',
            isDark ? 'text-slate-400' : 'text-slate-600'
          )}>
            Upload your resume, get an instant ATS score, generate personalized interview questions,
            and build tailored resumes — all powered by cutting-edge AI.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <Link to="/register" className="btn-primary px-8 py-3 text-base shadow-xl shadow-brand-500/30">
              Start Free Analysis <ArrowRight size={18} />
            </Link>
            <Link
              to="/login"
              className={cn(
                'btn-secondary px-8 py-3 text-base',
              )}
            >
              I Have an Account
            </Link>
          </div>

          {/* Social proof stats */}
          <div className={cn(
            'mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl mx-auto',
          )}>
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl font-bold gradient-text">{stat.value}</p>
                <p className={cn('text-xs font-medium mt-1', isDark ? 'text-slate-500' : 'text-slate-400')}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features Grid ─────────────────────────────────────────── */}
      <section className={cn('py-20 px-6 lg:px-12', isDark ? 'bg-slate-900/50' : 'bg-slate-50')}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className={cn('text-3xl sm:text-4xl font-bold', isDark ? 'text-slate-100' : 'text-slate-900')}>
              Everything You Need to <span className="gradient-text">Ace Your Career</span>
            </h2>
            <p className={cn('text-base mt-3 max-w-xl mx-auto', isDark ? 'text-slate-400' : 'text-slate-600')}>
              Four powerful AI-driven tools in one platform.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className={cn(
                  'glass-card p-6 card-hover group',
                  isDark ? 'hover:border-brand-500/30' : 'hover:border-brand-300'
                )}
              >
                <div className={cn(
                  'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4',
                  'group-hover:scale-110 transition-transform duration-300',
                  f.color
                )}>
                  <f.icon size={22} className="text-white" />
                </div>
                <h3 className={cn('text-lg font-bold mb-2', isDark ? 'text-slate-200' : 'text-slate-800')}>
                  {f.title}
                </h3>
                <p className={cn('text-sm leading-relaxed', isDark ? 'text-slate-400' : 'text-slate-600')}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How It Works ──────────────────────────────────────────── */}
      <section className="py-20 px-6 lg:px-12">
        <div className="max-w-4xl mx-auto">
          <h2 className={cn('text-3xl font-bold text-center mb-14', isDark ? 'text-slate-100' : 'text-slate-900')}>
            How It Works
          </h2>

          <div className="space-y-8">
            {[
              { step: '01', title: 'Upload Your Resume', desc: 'Drop your PDF or DOCX file. Our AI extracts and structures all content.' },
              { step: '02', title: 'Select Your Target Role', desc: 'Choose a job role and optionally paste a job description for precision.' },
              { step: '03', title: 'Get AI Insights', desc: 'Receive ATS score, interview questions, suggestions, and a tailored resume.' },
              { step: '04', title: 'Download & Apply', desc: 'Edit your AI-generated resume, export as PDF, and apply with confidence.' },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-5">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {item.step}
                </div>
                <div>
                  <h3 className={cn('text-lg font-semibold', isDark ? 'text-slate-200' : 'text-slate-800')}>
                    {item.title}
                  </h3>
                  <p className={cn('text-sm mt-1', isDark ? 'text-slate-400' : 'text-slate-600')}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ───────────────────────────────────────────────────── */}
      <section className={cn('py-20 px-6 lg:px-12', isDark ? 'bg-slate-900/50' : 'bg-brand-50')}>
        <div className="max-w-3xl mx-auto text-center">
          <h2 className={cn('text-3xl font-bold', isDark ? 'text-slate-100' : 'text-slate-900')}>
            Ready to Supercharge Your Career?
          </h2>
          <p className={cn('text-base mt-3 mb-8', isDark ? 'text-slate-400' : 'text-slate-600')}>
            Join thousands of job seekers using AI to land better jobs, faster.
          </p>
          <Link to="/register" className="btn-primary px-10 py-3.5 text-base shadow-xl shadow-brand-500/30">
            Get Started Free <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* ─── Footer ────────────────────────────────────────────────── */}
      <footer className={cn(
        'py-8 px-6 text-center border-t',
        isDark ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-400'
      )}>
        <p className="text-sm">
          © {new Date().getFullYear()} CareerFit AI. Built with ❤️ for job seekers.
        </p>
      </footer>
    </div>
  );
}
