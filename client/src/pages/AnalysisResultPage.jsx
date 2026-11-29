/**
 * client/src/pages/AnalysisResultPage.jsx
 * Displays full ATS analysis results with charts and breakdowns.
 */
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BarChart3, ArrowLeft, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import useThemeStore from '@/store/themeStore';
import { cn, getScoreInfo, titleCase } from '@/lib/utils';
import { PageLoader } from '@/components/ui/Loader';
import ScoreCircle from '@/components/ui/ScoreCircle';
import ScoreBar from '@/components/ui/ScoreBar';
import SkillChips from '@/components/ui/SkillChips';
import api from '@/lib/axios';

export default function AnalysisResultPage() {
  const { id } = useParams();
  const { isDark } = useThemeStore();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/analysis/${id}`).then(({ data }) => setAnalysis(data.data.analysis)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader text="Loading analysis..." />;
  if (!analysis) return <div className="text-center py-20 text-slate-400">Analysis not found.</div>;

  const ss = analysis.sectionScores || {};
  const radarData = [
    { category: 'Formatting', score: ss.formatting || 0, fullMark: 100 },
    { category: 'Keywords', score: ss.keywords || 0, fullMark: 100 },
    { category: 'Experience', score: ss.experience || 0, fullMark: 100 },
    { category: 'Skills', score: ss.skills || 0, fullMark: 100 },
    { category: 'Education', score: ss.education || 0, fullMark: 100 },
    { category: 'Impact', score: ss.impact || 0, fullMark: 100 },
  ];

  const barData = radarData.map((d) => ({ ...d, fill: getScoreInfo(d.score).color }));

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link to="/analysis" className={cn('p-2 rounded-lg transition-colors', isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100')}>
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="section-title text-2xl flex items-center gap-2"><BarChart3 size={22} className="text-brand-400" /> Analysis Result</h1>
          <p className={cn('text-sm', isDark ? 'text-slate-400' : 'text-slate-500')}>
            Target: <span className="font-semibold">{analysis.targetRole}</span>
          </p>
        </div>
      </div>

      {/* Score + Radar Row */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="glass-card p-6 flex items-center justify-center">
          <ScoreCircle score={analysis.overallScore} size={160} label="Overall ATS Score" />
        </div>

        <div className="glass-card p-6 md:col-span-2">
          <h3 className={cn('text-sm font-semibold mb-4', isDark ? 'text-slate-300' : 'text-slate-700')}>Section Breakdown</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke={isDark ? '#334155' : '#e2e8f0'} />
                <PolarAngleAxis dataKey="category" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Section bars */}
      <div className="glass-card p-6">
        <h3 className={cn('text-sm font-semibold mb-4', isDark ? 'text-slate-300' : 'text-slate-700')}>Scores by Section</h3>
        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
          {radarData.map((d) => (
            <ScoreBar key={d.category} label={d.category} score={d.score} />
          ))}
        </div>
      </div>

      {/* Summary */}
      {analysis.summary && (
        <div className="glass-card p-6">
          <h3 className={cn('text-sm font-semibold mb-2', isDark ? 'text-slate-300' : 'text-slate-700')}>AI Summary</h3>
          <p className={cn('text-sm leading-relaxed', isDark ? 'text-slate-400' : 'text-slate-600')}>{analysis.summary}</p>
        </div>
      )}

      {/* Keywords */}
      <div className="grid md:grid-cols-2 gap-6">
        {analysis.matchedKeywords?.length > 0 && (
          <div className="glass-card p-6">
            <h3 className={cn('text-sm font-semibold mb-3 flex items-center gap-2', isDark ? 'text-slate-300' : 'text-slate-700')}>
              <TrendingUp size={16} className="text-emerald-400" /> Matched Keywords
            </h3>
            <SkillChips skills={analysis.matchedKeywords} variant="matched" />
          </div>
        )}
        {analysis.missingKeywords?.length > 0 && (
          <div className="glass-card p-6">
            <h3 className={cn('text-sm font-semibold mb-3 flex items-center gap-2', isDark ? 'text-slate-300' : 'text-slate-700')}>
              <AlertTriangle size={16} className="text-amber-400" /> Missing Keywords
            </h3>
            <SkillChips skills={analysis.missingKeywords} variant="missing" />
          </div>
        )}
      </div>

      {/* Strengths / Weaknesses / Skill Gaps */}
      <div className="grid md:grid-cols-3 gap-6">
        {[
          { title: 'Strengths', items: analysis.strengths, icon: TrendingUp, color: 'text-emerald-400', bg: isDark ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200' },
          { title: 'Weaknesses', items: analysis.weaknesses, icon: TrendingDown, color: 'text-red-400', bg: isDark ? 'bg-red-500/5 border-red-500/20' : 'bg-red-50 border-red-200' },
          { title: 'Skill Gaps', items: analysis.skillGaps, icon: AlertTriangle, color: 'text-amber-400', bg: isDark ? 'bg-amber-500/5 border-amber-500/20' : 'bg-amber-50 border-amber-200' },
        ].map(({ title, items, icon: Icon, color, bg }) => items?.length > 0 && (
          <div key={title} className={cn('rounded-xl border p-5', bg)}>
            <h3 className={cn('text-sm font-semibold flex items-center gap-2 mb-3', color)}>
              <Icon size={16} /> {title}
            </h3>
            <ul className="space-y-2">
              {items.map((item, i) => (
                <li key={i} className={cn('text-xs leading-relaxed', isDark ? 'text-slate-300' : 'text-slate-600')}>
                  • {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
