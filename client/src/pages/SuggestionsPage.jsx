/**
 * client/src/pages/SuggestionsPage.jsx
 * Resume improvement suggestions — select resume & generate.
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lightbulb, Sparkles, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import useThemeStore from '@/store/themeStore';
import { cn } from '@/lib/utils';
import { PageLoader, ButtonLoader } from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/axios';

export default function SuggestionsPage() {
  const { isDark } = useThemeStore();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedResume, setSelectedResume] = useState('');
  const [targetRole, setTargetRole] = useState('');

  useEffect(() => {
    api.get('/resume?limit=50').then(({ data }) => {
      const parsed = (data.data || []).filter((r) => r.parseStatus === 'success');
      setResumes(parsed);
      if (parsed.length > 0) setSelectedResume(parsed[0]._id);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleGenerate = async () => {
    if (!selectedResume) { toast.error('Please select a resume.'); return; }
    setGenerating(true);
    try {
      const { data } = await api.post(`/suggestions/${selectedResume}`, { targetRole: targetRole.trim() || null });
      toast.success('Suggestions generated!');
      navigate(`/suggestions/${data.data.suggestion._id}`);
    } catch (err) { toast.error(err.message || 'Generation failed'); } finally { setGenerating(false); }
  };

  if (loading) return <PageLoader text="Loading resumes..." />;
  if (resumes.length === 0) return <EmptyState icon={FileText} title="No parsed resumes" description="Upload a resume first." action={() => navigate('/upload')} actionLabel="Upload Resume" />;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title text-2xl flex items-center gap-2"><Lightbulb size={24} className="text-amber-400" /> Resume Suggestions</h1>
        <p className={cn('text-sm mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>Get section-by-section improvement suggestions with before/after rewrites.</p>
      </div>
      <div className="glass-card p-6 space-y-5">
        <div>
          <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>Select Resume</label>
          <select value={selectedResume} onChange={(e) => setSelectedResume(e.target.value)} className="input-base">
            {resumes.map((r) => <option key={r._id} value={r._id}>{r.label || r.originalName}</option>)}
          </select>
        </div>
        <div>
          <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>Target Role (optional)</label>
          <input type="text" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className="input-base" placeholder="e.g. Frontend Developer" />
        </div>
        <button onClick={handleGenerate} disabled={generating} className="btn-primary w-full">
          {generating ? <ButtonLoader text="Generating suggestions" /> : <><Sparkles size={16} /> Generate Suggestions</>}
        </button>
      </div>
    </div>
  );
}
