/**
 * client/src/pages/AnalysisPage.jsx
 * Resume analysis page — select resume + target role and run ATS analysis.
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Play, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import useThemeStore from '@/store/themeStore';
import { cn, formatDate } from '@/lib/utils';
import { PageLoader, ButtonLoader } from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/axios';

export default function AnalysisPage() {
  const { isDark } = useThemeStore();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResume, setSelectedResume] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    api.get('/resume?limit=50').then(({ data }) => {
      const parsed = (data.data || []).filter((r) => r.parseStatus === 'success');
      setResumes(parsed);
      if (parsed.length > 0) setSelectedResume(parsed[0]._id);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleAnalyze = async () => {
    if (!selectedResume || !targetRole.trim()) {
      toast.error('Please select a resume and enter a target role.');
      return;
    }
    setAnalyzing(true);
    try {
      const { data } = await api.post(`/analysis/${selectedResume}`, {
        targetRole: targetRole.trim(),
        jobDescription: jobDescription.trim() || null,
      });
      toast.success('Analysis complete!');
      navigate(`/analysis/${data.data.analysis._id}`);
    } catch (err) {
      toast.error(err.message || 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <PageLoader text="Loading resumes..." />;

  if (resumes.length === 0) {
    return <EmptyState icon={FileText} title="No parsed resumes" description="Upload and parse a resume first." action={() => navigate('/upload')} actionLabel="Upload Resume" />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title text-2xl flex items-center gap-2"><BarChart3 size={24} className="text-brand-400" /> ATS Resume Analysis</h1>
        <p className={cn('text-sm mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>Select a resume and target role to get a comprehensive ATS score breakdown.</p>
      </div>

      <div className="glass-card p-6 space-y-5">
        <div>
          <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>Select Resume</label>
          <select value={selectedResume} onChange={(e) => setSelectedResume(e.target.value)} className="input-base">
            {resumes.map((r) => (
              <option key={r._id} value={r._id}>{r.label || r.originalName} · {formatDate(r.createdAt)}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>Target Job Role *</label>
          <input type="text" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className="input-base" placeholder="e.g. MERN Developer, Data Analyst" />
        </div>

        <div>
          <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>Job Description (optional)</label>
          <textarea value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} className="input-base min-h-[120px] resize-y" placeholder="Paste the job description here for more accurate analysis..." />
        </div>

        <button onClick={handleAnalyze} disabled={analyzing || !targetRole.trim()} className="btn-primary w-full">
          {analyzing ? <ButtonLoader text="Analyzing" /> : <><Play size={16} /> Run Analysis</>}
        </button>
      </div>
    </div>
  );
}
