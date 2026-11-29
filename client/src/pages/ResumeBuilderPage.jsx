/**
 * client/src/pages/ResumeBuilderPage.jsx
 * AI-powered resume builder: configure role, JD, and template to generate a tailored resume.
 */
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FileText,
  Sparkles,
  ArrowRight,
  Download,
  Trash2,
  Calendar,
  Check,
  Layout,
  ExternalLink,
  Layers,
} from 'lucide-react';
import toast from 'react-hot-toast';
import useThemeStore from '@/store/themeStore';
import { cn, formatDate } from '@/lib/utils';
import { PageLoader, ButtonLoader } from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/axios';

const TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern Accent',
    desc: 'Two-column feel, vibrant accent headers, perfect for tech and product roles.',
    accent: 'from-blue-500 to-indigo-600',
    badge: 'Popular',
  },
  {
    id: 'classic',
    name: 'Classic Corporate',
    desc: 'Timeless single-column typography, elegant rules, trusted by recruiters worldwide.',
    accent: 'from-slate-700 to-slate-900',
    badge: 'Standard',
  },
  {
    id: 'minimal',
    name: 'Minimal Clean',
    desc: 'Generous whitespace, refined mono-accent structure, focused on pure content.',
    accent: 'from-emerald-600 to-teal-700',
    badge: 'Sleek',
  },
];

export default function ResumeBuilderPage() {
  const { isDark } = useThemeStore();
  const navigate = useNavigate();

  const [resumes, setResumes] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  // Form state
  const [selectedResume, setSelectedResume] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('modern');

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [resumesRes, historyRes] = await Promise.all([
        api.get('/resume?limit=50'),
        api.get('/generate-resume/history/all?limit=10'),
      ]);

      const parsed = (resumesRes.data.data || []).filter((r) => r.parseStatus === 'success');
      setResumes(parsed);
      if (parsed.length > 0) {
        setSelectedResume(parsed[0]._id);
      }

      setHistory(historyRes.data.data || []);
    } catch (err) {
      toast.error('Failed to load resume builder data.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedResume) {
      toast.error('Please select a source resume.');
      return;
    }
    if (!targetRole.trim()) {
      toast.error('Please specify a target role.');
      return;
    }

    setGenerating(true);
    try {
      const { data } = await api.post('/generate-resume', {
        resumeId: selectedResume,
        targetRole: targetRole.trim(),
        jobDescription: jobDescription.trim() || undefined,
        template: selectedTemplate,
      });

      toast.success('Role-tailored resume generated successfully!');
      const newId = data.data.generatedResume._id;
      navigate(`/resume-builder/${newId}`);
    } catch (err) {
      toast.error(err.message || 'Resume generation failed. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleDeleteResume = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this generated resume?')) return;
    try {
      await api.delete(`/generate-resume/${id}`);
      setHistory((prev) => prev.filter((item) => item._id !== id));
      toast.success('Resume deleted.');
    } catch (err) {
      toast.error(err.message || 'Failed to delete resume.');
    }
  };

  const handleDownloadPDF = async (id, role, e) => {
    e.stopPropagation();
    try {
      toast.loading('Generating PDF...', { id: `pdf-${id}` });
      const response = await api.get(`/generate-resume/${id}/pdf`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${role.replace(/\s+/g, '_')}_Resume.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('PDF downloaded!', { id: `pdf-${id}` });
    } catch (err) {
      toast.error('Failed to download PDF.', { id: `pdf-${id}` });
    }
  };

  if (loading) {
    return <PageLoader text="Loading Resume Builder..." />;
  }

  if (resumes.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="No Parsed Resumes Found"
        description="To generate an AI-tailored resume, you must first upload a base resume to provide your experience, education, and skills."
        action={() => navigate('/upload')}
        actionLabel="Upload Resume Now"
      />
    );
  }

  return (
    <div className="space-y-10 animate-fade-in max-w-5xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-500/10 text-brand-400 border border-brand-500/20 mb-3">
            <Sparkles size={14} className="text-brand-400" />
            AI Resume Tailoring Engine
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Role-Tailored Resume Builder
          </h1>
          <p className={cn('text-sm mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Transform your base resume into an ATS-optimized, role-specific masterpiece with customizable templates and instant PDF export.
          </p>
        </div>
      </div>

      {/* Main Generator Form Card */}
      <div
        className={cn(
          'rounded-2xl border p-6 md:p-8 backdrop-blur-sm shadow-xl transition-all',
          isDark
            ? 'bg-slate-900/60 border-slate-800'
            : 'bg-white/80 border-slate-200'
        )}
      >
        <form onSubmit={handleGenerate} className="space-y-7">
          {/* Step 1: Source Resume & Target Role */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={cn('block text-sm font-semibold mb-2', isDark ? 'text-slate-300' : 'text-slate-700')}>
                1. Select Source Resume <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedResume}
                onChange={(e) => setSelectedResume(e.target.value)}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all',
                  isDark
                    ? 'bg-slate-800/80 border-slate-700 text-slate-100'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                )}
              >
                {resumes.map((res) => (
                  <option key={res._id} value={res._id}>
                    {res.originalName} ({res.parsed?.name || 'Parsed'}) – {formatDate(res.createdAt)}
                  </option>
                ))}
              </select>
              <p className={cn('text-xs mt-1.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Experience and projects from this resume will be enhanced.
              </p>
            </div>

            <div>
              <label className={cn('block text-sm font-semibold mb-2', isDark ? 'text-slate-300' : 'text-slate-700')}>
                2. Target Job Role <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Senior Frontend Engineer, Product Manager"
                className={cn(
                  'w-full px-4 py-3 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all',
                  isDark
                    ? 'bg-slate-800/80 border-slate-700 text-slate-100 placeholder:text-slate-500'
                    : 'bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400'
                )}
                required
              />
              <p className={cn('text-xs mt-1.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                The role you are applying to. AI aligns your keywords and summary to this.
              </p>
            </div>
          </div>

          {/* Step 2: Optional Job Description */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className={cn('text-sm font-semibold', isDark ? 'text-slate-300' : 'text-slate-700')}>
                3. Paste Job Description <span className={cn('font-normal text-xs', isDark ? 'text-slate-500' : 'text-slate-400')}>(Optional, Recommended)</span>
              </label>
            </div>
            <textarea
              rows={4}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the target job description here to optimize ATS keywords, bullet points, and highlight exact matching skill sets..."
              className={cn(
                'w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all',
                isDark
                  ? 'bg-slate-800/80 border-slate-700 text-slate-100 placeholder:text-slate-500'
                  : 'bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400'
              )}
            />
          </div>

          {/* Step 3: Template Selector */}
          <div>
            <label className={cn('block text-sm font-semibold mb-3', isDark ? 'text-slate-300' : 'text-slate-700')}>
              4. Select Resume Design Template
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {TEMPLATES.map((tpl) => {
                const isSelected = selectedTemplate === tpl.id;
                return (
                  <div
                    key={tpl.id}
                    onClick={() => setSelectedTemplate(tpl.id)}
                    className={cn(
                      'relative cursor-pointer p-4 rounded-xl border transition-all text-left group',
                      isSelected
                        ? isDark
                          ? 'border-brand-500 bg-brand-500/10 shadow-lg shadow-brand-500/10'
                          : 'border-brand-500 bg-brand-50/80 shadow-md shadow-brand-500/10 ring-2 ring-brand-500'
                        : isDark
                        ? 'border-slate-800 bg-slate-800/50 hover:border-slate-700'
                        : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
                    )}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={cn(
                            'w-3.5 h-3.5 rounded-full bg-gradient-to-tr',
                            tpl.accent
                          )}
                        />
                        <span className="font-semibold text-sm">{tpl.name}</span>
                      </div>
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full bg-brand-500 text-white flex items-center justify-center">
                          <Check size={12} strokeWidth={3} />
                        </div>
                      ) : (
                        <span className={cn('text-2xs px-2 py-0.5 rounded-md font-medium', isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-600')}>
                          {tpl.badge}
                        </span>
                      )}
                    </div>
                    <p className={cn('text-xs line-clamp-2', isDark ? 'text-slate-400' : 'text-slate-500')}>
                      {tpl.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CTA Button */}
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={generating}
              className={cn(
                'flex items-center gap-2.5 px-7 py-3.5 rounded-xl font-medium text-sm text-white shadow-lg transition-all',
                'bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500',
                'shadow-brand-500/25 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed'
              )}
            >
              {generating ? (
                <>
                  <ButtonLoader />
                  <span>Tailoring Resume with AI...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Generate Tailored Resume</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Previously Generated Resumes Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers size={18} className="text-brand-400" />
            <h2 className="text-lg font-bold">Your Tailored Resumes</h2>
          </div>
          {history.length > 0 && (
            <span className={cn('text-xs font-medium', isDark ? 'text-slate-400' : 'text-slate-500')}>
              {history.length} generated
            </span>
          )}
        </div>

        {history.length === 0 ? (
          <div
            className={cn(
              'rounded-xl border p-8 text-center',
              isDark ? 'bg-slate-900/30 border-slate-800' : 'bg-slate-50 border-slate-200'
            )}
          >
            <p className={cn('text-sm', isDark ? 'text-slate-400' : 'text-slate-500')}>
              No tailored resumes generated yet. Fill in the form above to build your first tailored resume!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {history.map((item) => (
              <div
                key={item._id}
                onClick={() => navigate(`/resume-builder/${item._id}`)}
                className={cn(
                  'group p-5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between',
                  isDark
                    ? 'bg-slate-900/60 border-slate-800 hover:border-brand-500/40 hover:bg-slate-800/60'
                    : 'bg-white border-slate-200 hover:border-brand-400 hover:shadow-md'
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-semibold text-base group-hover:text-brand-400 transition-colors line-clamp-1">
                      {item.title || `${item.targetRole} Resume`}
                    </h3>
                    <span
                      className={cn(
                        'text-2xs px-2.5 py-0.5 rounded-full capitalize font-semibold border',
                        item.template === 'modern'
                          ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                          : item.template === 'classic'
                          ? 'bg-slate-500/10 text-slate-300 border-slate-500/20'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      )}
                    >
                      {item.template}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs mb-3 text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar size={13} />
                      {formatDate(item.createdAt)}
                    </span>
                    {item.isEdited && (
                      <span className="text-amber-400 font-medium bg-amber-400/10 px-1.5 py-0.5 rounded">
                        Edited
                      </span>
                    )}
                    {item.pdfExports > 0 && (
                      <span>{item.pdfExports} {item.pdfExports === 1 ? 'download' : 'downloads'}</span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/40 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => handleDownloadPDF(item._id, item.targetRole, e)}
                      title="Download PDF"
                      className={cn(
                        'p-1.5 rounded-lg border transition-colors flex items-center gap-1 text-xs font-medium',
                        isDark
                          ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
                          : 'border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700'
                      )}
                    >
                      <Download size={13} />
                      <span>PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteResume(item._id, e)}
                      title="Delete Resume"
                      className={cn(
                        'p-1.5 rounded-lg border transition-colors text-rose-400 hover:bg-rose-500/10',
                        isDark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-100'
                      )}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <span className="text-xs font-medium text-brand-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Open Editor</span>
                    <ArrowRight size={13} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
