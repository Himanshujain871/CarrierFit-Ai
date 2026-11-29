/**
 * client/src/pages/InterviewResultPage.jsx
 * Displays generated interview questions with filtering and practice mode.
 */
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Filter, MessageSquareMore, Send, X } from 'lucide-react';
import toast from 'react-hot-toast';
import useThemeStore from '@/store/themeStore';
import { cn, titleCase, getDifficultyColor } from '@/lib/utils';
import { PageLoader, ButtonLoader } from '@/components/ui/Loader';
import QuestionCard from '@/components/ui/QuestionCard';
import api from '@/lib/axios';

export default function InterviewResultPage() {
  const { id } = useParams();
  const { isDark } = useThemeStore();
  const [set, setSet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState('all');
  const [filterDiff, setFilterDiff] = useState('all');
  const [practiceQ, setPracticeQ] = useState(null);
  const [answer, setAnswer] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    api.get(`/interview/${id}`).then(({ data }) => setSet(data.data.interviewSet)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const handleEvaluate = async () => {
    if (!answer.trim() || answer.trim().length < 10) { toast.error('Please write a more detailed answer.'); return; }
    setEvaluating(true);
    try {
      const { data } = await api.post('/interview/evaluate', { question: practiceQ.question, userAnswer: answer.trim(), category: practiceQ.category, targetRole: set.targetRole });
      setFeedback(data.data.evaluation);
      toast.success('Answer evaluated!');
    } catch (err) { toast.error(err.message || 'Evaluation failed'); } finally { setEvaluating(false); }
  };

  if (loading) return <PageLoader text="Loading questions..." />;
  if (!set) return <div className="text-center py-20 text-slate-400">Interview set not found.</div>;

  const questions = (set.questions || []).filter((q) => {
    if (filterCat !== 'all' && q.category !== filterCat) return false;
    if (filterDiff !== 'all' && q.difficulty !== filterDiff) return false;
    return true;
  });

  const categories = [...new Set((set.questions || []).map((q) => q.category))];
  const difficulties = [...new Set((set.questions || []).map((q) => q.difficulty))];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link to="/interview" className={cn('p-2 rounded-lg transition-colors', isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100')}><ArrowLeft size={18} /></Link>
        <div>
          <h1 className="section-title text-2xl flex items-center gap-2"><MessageSquareMore size={22} className="text-violet-400" /> {set.title || 'Interview Questions'}</h1>
          <p className={cn('text-sm', isDark ? 'text-slate-400' : 'text-slate-500')}>
            {set.questions?.length} questions · {set.targetRole}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <Filter size={14} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
        <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} className="input-base w-auto text-xs py-1.5 px-3">
          <option value="all">All Categories</option>
          {categories.map((c) => <option key={c} value={c}>{titleCase(c.replace('-', ' '))}</option>)}
        </select>
        <select value={filterDiff} onChange={(e) => setFilterDiff(e.target.value)} className="input-base w-auto text-xs py-1.5 px-3">
          <option value="all">All Difficulties</option>
          {difficulties.map((d) => <option key={d} value={d}>{titleCase(d)}</option>)}
        </select>
        <span className={cn('text-xs ml-auto', isDark ? 'text-slate-500' : 'text-slate-400')}>
          Showing {questions.length} of {set.questions?.length}
        </span>
      </div>

      {/* Question list */}
      <div className="space-y-4">
        {questions.map((q, i) => (
          <QuestionCard key={q._id || i} question={q} index={i} onPractice={(q) => { setPracticeQ(q); setAnswer(''); setFeedback(null); }} />
        ))}
      </div>

      {/* Practice modal */}
      {practiceQ && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setPracticeQ(null)}>
          <div className={cn('w-full max-w-lg rounded-2xl border p-6 max-h-[80vh] overflow-y-auto', isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200')} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <h3 className={cn('text-sm font-bold', isDark ? 'text-slate-200' : 'text-slate-800')}>Practice Mode</h3>
              <button onClick={() => setPracticeQ(null)} className={cn('p-1 rounded-lg', isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100')}><X size={16} /></button>
            </div>
            <p className={cn('text-sm font-medium mb-4', isDark ? 'text-slate-300' : 'text-slate-700')}>{practiceQ.question}</p>
            <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} className="input-base min-h-[120px] resize-y mb-4" placeholder="Type your answer here..." />
            <button onClick={handleEvaluate} disabled={evaluating || answer.trim().length < 10} className="btn-primary w-full">
              {evaluating ? <ButtonLoader text="Evaluating" /> : <><Send size={16} /> Submit Answer</>}
            </button>

            {feedback && (
              <div className={cn('mt-4 p-4 rounded-xl border space-y-3', isDark ? 'bg-slate-700/50 border-slate-600' : 'bg-slate-50 border-slate-200')}>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold gradient-text">{feedback.score}/10</span>
                  <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', feedback.score >= 7 ? 'bg-emerald-500/20 text-emerald-400' : feedback.score >= 4 ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400')}>{feedback.scoreLabel}</span>
                </div>
                {feedback.strengths?.length > 0 && <div><p className="text-xs font-semibold text-emerald-400 mb-1">Strengths:</p>{feedback.strengths.map((s, i) => <p key={i} className={cn('text-xs', isDark ? 'text-slate-300' : 'text-slate-600')}>✓ {s}</p>)}</div>}
                {feedback.improvements?.length > 0 && <div><p className="text-xs font-semibold text-amber-400 mb-1">Improvements:</p>{feedback.improvements.map((s, i) => <p key={i} className={cn('text-xs', isDark ? 'text-slate-300' : 'text-slate-600')}>→ {s}</p>)}</div>}
                {feedback.suggestedAnswer && <div><p className="text-xs font-semibold text-brand-400 mb-1">Better Answer:</p><p className={cn('text-xs leading-relaxed', isDark ? 'text-slate-300' : 'text-slate-600')}>{feedback.suggestedAnswer}</p></div>}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
