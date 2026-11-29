/**
 * client/src/pages/InterviewPage.jsx
 * Interview question generation form.
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquareMore, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import useThemeStore from '@/store/themeStore';
import { cn, formatDate } from '@/lib/utils';
import { PageLoader, ButtonLoader } from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/axios';

const CATEGORIES = ['technical', 'project', 'behavioral', 'situational', 'role-specific'];

export default function InterviewPage() {
  const { isDark } = useThemeStore();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [form, setForm] = useState({ resumeId: '', targetRole: '', jobDescription: '', categories: [...CATEGORIES], count: 10, difficulty: 'mixed' });

  useEffect(() => {
    api.get('/resume?limit=50').then(({ data }) => {
      const parsed = (data.data || []).filter((r) => r.parseStatus === 'success');
      setResumes(parsed);
      if (parsed.length > 0) setForm((f) => ({ ...f, resumeId: parsed[0]._id }));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleCategory = (cat) => {
    setForm((f) => {
      const cats = f.categories.includes(cat) ? f.categories.filter((c) => c !== cat) : [...f.categories, cat];
      return { ...f, categories: cats.length ? cats : [cat] };
    });
  };

  const handleGenerate = async () => {
    if (!form.resumeId || !form.targetRole.trim()) { toast.error('Select resume and enter target role.'); return; }
    setGenerating(true);
    try {
      const { data } = await api.post('/interview/generate', { ...form, targetRole: form.targetRole.trim(), jobDescription: form.jobDescription.trim() || null });
      toast.success(`${data.data.interviewSet.questions?.length || 0} questions generated!`);
      navigate(`/interview/${data.data.interviewSet._id}`);
    } catch (err) { toast.error(err.message || 'Generation failed'); } finally { setGenerating(false); }
  };

  if (loading) return <PageLoader text="Loading resumes..." />;
  if (resumes.length === 0) return <EmptyState icon={MessageSquareMore} title="No parsed resumes" description="Upload a resume first." action={() => navigate('/upload')} actionLabel="Upload Resume" />;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title text-2xl flex items-center gap-2"><MessageSquareMore size={24} className="text-violet-400" /> Interview Prep</h1>
        <p className={cn('text-sm mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>Generate personalized interview questions from your resume.</p>
      </div>

      <div className="glass-card p-6 space-y-5">
        <div>
          <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>Select Resume</label>
          <select value={form.resumeId} onChange={(e) => setForm({ ...form, resumeId: e.target.value })} className="input-base">
            {resumes.map((r) => <option key={r._id} value={r._id}>{r.label || r.originalName}</option>)}
          </select>
        </div>
        <div>
          <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>Target Role *</label>
          <input type="text" value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })} className="input-base" placeholder="e.g. MERN Developer" />
        </div>
        <div>
          <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>Categories</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button key={cat} type="button" onClick={() => toggleCategory(cat)} className={cn('text-xs font-medium px-3 py-1.5 rounded-full border transition-all', form.categories.includes(cat) ? (isDark ? 'bg-brand-500/20 text-brand-400 border-brand-500/40' : 'bg-brand-100 text-brand-700 border-brand-300') : (isDark ? 'bg-slate-800 text-slate-400 border-slate-600' : 'bg-slate-100 text-slate-500 border-slate-300'))}>
                {cat.replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>Count</label>
            <select value={form.count} onChange={(e) => setForm({ ...form, count: +e.target.value })} className="input-base">
              {[5, 10, 15, 20, 25, 30].map((n) => <option key={n} value={n}>{n} questions</option>)}
            </select>
          </div>
          <div>
            <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>Difficulty</label>
            <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="input-base">
              <option value="mixed">Mixed</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>
        <div>
          <label className={cn('block text-sm font-medium mb-1.5', isDark ? 'text-slate-300' : 'text-slate-700')}>Job Description (optional)</label>
          <textarea value={form.jobDescription} onChange={(e) => setForm({ ...form, jobDescription: e.target.value })} className="input-base min-h-[100px] resize-y" placeholder="Paste JD for more relevant questions..." />
        </div>
        <button onClick={handleGenerate} disabled={generating || !form.targetRole.trim()} className="btn-primary w-full">
          {generating ? <ButtonLoader text="Generating questions" /> : <><Zap size={16} /> Generate Questions</>}
        </button>
      </div>
    </div>
  );
}
