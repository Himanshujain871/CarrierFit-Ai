/**
 * client/src/pages/SuggestionResultPage.jsx
 * Shows improvement suggestions grouped by section with priority badges.
 */
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Lightbulb, ArrowRight } from 'lucide-react';
import useThemeStore from '@/store/themeStore';
import { cn, getPriorityColor, titleCase } from '@/lib/utils';
import { PageLoader } from '@/components/ui/Loader';
import api from '@/lib/axios';

export default function SuggestionResultPage() {
  const { id } = useParams();
  const { isDark } = useThemeStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/suggestions/${id}`).then(({ data }) => setData(data.data.suggestion)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader text="Loading suggestions..." />;
  if (!data) return <div className="text-center py-20 text-slate-400">Suggestion set not found.</div>;

  const s = data.suggestions || {};

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link to="/suggestions" className={cn('p-2 rounded-lg', isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100')}><ArrowLeft size={18} /></Link>
        <h1 className="section-title text-2xl flex items-center gap-2"><Lightbulb size={22} className="text-amber-400" /> Improvement Suggestions</h1>
      </div>

      {/* Priority summary */}
      <div className="flex gap-4">
        {Object.entries(data.prioritySummary || {}).map(([p, c]) => c > 0 && (
          <span key={p} className={cn('text-xs font-medium px-3 py-1.5 rounded-full border', getPriorityColor(p))}>
            {titleCase(p)}: {c}
          </span>
        ))}
      </div>

      {/* Summary suggestion */}
      {s.summary && (
        <div className="glass-card p-5">
          <h3 className={cn('text-sm font-semibold mb-3', isDark ? 'text-slate-300' : 'text-slate-700')}>Professional Summary</h3>
          {s.summary.current && <div className={cn('p-3 rounded-lg mb-2 text-xs', isDark ? 'bg-red-500/5 border border-red-500/20 text-slate-300' : 'bg-red-50 border border-red-200 text-slate-600')}><span className="font-semibold text-red-400">Before:</span> {s.summary.current}</div>}
          {s.summary.suggested && <div className={cn('p-3 rounded-lg mb-2 text-xs', isDark ? 'bg-emerald-500/5 border border-emerald-500/20 text-slate-300' : 'bg-emerald-50 border border-emerald-200 text-slate-600')}><span className="font-semibold text-emerald-400">After:</span> {s.summary.suggested}</div>}
          {s.summary.reason && <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>💡 {s.summary.reason}</p>}
        </div>
      )}

      {/* Experience bullets */}
      {(s.experience || []).map((exp, i) => (
        <div key={i} className="glass-card p-5">
          <h3 className={cn('text-sm font-semibold mb-1', isDark ? 'text-slate-300' : 'text-slate-700')}>{exp.role} — {exp.company}</h3>
          {(exp.bulletImprovements || []).map((b, j) => (
            <div key={j} className="mt-3 space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full border', getPriorityColor(b.priority))}>{titleCase(b.priority)}</span>
              </div>
              <div className={cn('p-2.5 rounded-lg text-xs', isDark ? 'bg-red-500/5 border border-red-500/15 text-slate-300' : 'bg-red-50 border border-red-100 text-slate-600')}>✗ {b.before}</div>
              <div className="flex items-center justify-center"><ArrowRight size={14} className="text-brand-400" /></div>
              <div className={cn('p-2.5 rounded-lg text-xs', isDark ? 'bg-emerald-500/5 border border-emerald-500/15 text-slate-300' : 'bg-emerald-50 border border-emerald-100 text-slate-600')}>✓ {b.after}</div>
              {b.reason && <p className={cn('text-xs', isDark ? 'text-slate-500' : 'text-slate-400')}>💡 {b.reason}</p>}
            </div>
          ))}
        </div>
      ))}

      {/* Skills */}
      {s.skills && (
        <div className="glass-card p-5">
          <h3 className={cn('text-sm font-semibold mb-3', isDark ? 'text-slate-300' : 'text-slate-700')}>Skills</h3>
          {s.skills.toAdd?.length > 0 && <p className={cn('text-xs mb-1', isDark ? 'text-slate-300' : 'text-slate-600')}><span className="text-emerald-400 font-semibold">Add:</span> {s.skills.toAdd.join(', ')}</p>}
          {s.skills.toRemove?.length > 0 && <p className={cn('text-xs mb-1', isDark ? 'text-slate-300' : 'text-slate-600')}><span className="text-red-400 font-semibold">Remove:</span> {s.skills.toRemove.join(', ')}</p>}
          {s.skills.reason && <p className={cn('text-xs mt-2', isDark ? 'text-slate-500' : 'text-slate-400')}>💡 {s.skills.reason}</p>}
        </div>
      )}

      {/* Formatting + General */}
      {(s.formatting || []).length > 0 && (
        <div className="glass-card p-5">
          <h3 className={cn('text-sm font-semibold mb-3', isDark ? 'text-slate-300' : 'text-slate-700')}>Formatting Issues</h3>
          {s.formatting.map((f, i) => (
            <div key={i} className="flex items-start gap-2 mb-2">
              <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full border mt-0.5', getPriorityColor(f.priority))}>{titleCase(f.priority)}</span>
              <div>
                <p className={cn('text-xs font-medium', isDark ? 'text-slate-300' : 'text-slate-700')}>{f.issue}</p>
                <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>Fix: {f.fix}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {(s.general || []).length > 0 && (
        <div className="glass-card p-5">
          <h3 className={cn('text-sm font-semibold mb-3', isDark ? 'text-slate-300' : 'text-slate-700')}>General Suggestions</h3>
          {s.general.map((g, i) => (
            <div key={i} className="flex items-start gap-2 mb-2">
              <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full border mt-0.5', getPriorityColor(g.priority))}>{titleCase(g.priority)}</span>
              <p className={cn('text-xs', isDark ? 'text-slate-300' : 'text-slate-600')}>{g.suggestion}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
