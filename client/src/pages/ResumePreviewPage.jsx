/**
 * client/src/pages/ResumePreviewPage.jsx
 * Full-featured interactive editor and live A4 preview for AI-generated resumes.
 * Supports template switching, real-time sync, and PDF download.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Download,
  Eye,
  Edit3,
  Columns,
  Plus,
  Trash2,
  Sparkles,
  ExternalLink,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Globe,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';
import useThemeStore from '@/store/themeStore';
import { cn } from '@/lib/utils';
import { PageLoader, ButtonLoader } from '@/components/ui/Loader';
import api from '@/lib/axios';

export default function ResumePreviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDark } = useThemeStore();

  const [resumeData, setResumeData] = useState(null);
  const [content, setContent] = useState(null);
  const [template, setTemplate] = useState('modern');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  // View mode for responsive screen: 'split', 'edit', 'preview'
  const [viewMode, setViewMode] = useState('split');
  const [activeTab, setActiveTab] = useState('contact'); // 'contact', 'summary', 'skills', 'experience', 'education', 'projects'

  useEffect(() => {
    fetchResume();
  }, [id]);

  const fetchResume = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/generate-resume/${id}`);
      const res = data.data.generatedResume;
      setResumeData(res);
      setContent(res.content || {});
      setTemplate(res.template || 'modern');
      setTitle(res.title || `${res.targetRole} Resume`);
    } catch (err) {
      toast.error(err.message || 'Failed to load generated resume.');
      navigate('/resume-builder');
    } finally {
      setLoading(false);
    }
  };

  const handleContentChange = (field, value) => {
    setContent((prev) => ({
      ...prev,
      [field]: value,
    }));
    setIsDirty(true);
  };

  const handleNestedChange = (parent, field, value) => {
    setContent((prev) => ({
      ...prev,
      [parent]: {
        ...(prev[parent] || {}),
        [field]: value,
      },
    }));
    setIsDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.patch(`/generate-resume/${id}`, {
        content,
        template,
        title,
      });
      setIsDirty(false);
      toast.success('Resume saved successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      // First save if dirty to ensure PDF has latest edits
      if (isDirty) {
        await api.patch(`/generate-resume/${id}`, {
          content,
          template,
          title,
        });
        setIsDirty(false);
      }

      toast.loading('Preparing high-quality PDF...', { id: 'pdf-dl' });
      const response = await api.get(`/generate-resume/${id}/pdf`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${(resumeData?.targetRole || 'Tailored').replace(/\s+/g, '_')}_Resume.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('PDF downloaded!', { id: 'pdf-dl' });
    } catch (err) {
      toast.error('Failed to download PDF.', { id: 'pdf-dl' });
    } finally {
      setDownloading(false);
    }
  };

  // ── Array item modifiers ──
  const addExperience = () => {
    const newExp = {
      company: 'New Company',
      title: 'Job Title',
      location: 'City, Country',
      startDate: '2023',
      endDate: 'Present',
      current: true,
      bullets: ['Describe your impact and achievements with metrics.'],
    };
    handleContentChange('experience', [newExp, ...(content.experience || [])]);
  };

  const updateExperience = (index, field, value) => {
    const list = [...(content.experience || [])];
    list[index] = { ...list[index], [field]: value };
    handleContentChange('experience', list);
  };

  const removeExperience = (index) => {
    const list = content.experience.filter((_, i) => i !== index);
    handleContentChange('experience', list);
  };

  const updateExpBullet = (expIndex, bulletIndex, value) => {
    const list = [...content.experience];
    const bullets = [...list[expIndex].bullets];
    bullets[bulletIndex] = value;
    list[expIndex].bullets = bullets;
    handleContentChange('experience', list);
  };

  const addExpBullet = (expIndex) => {
    const list = [...content.experience];
    list[expIndex].bullets = [...(list[expIndex].bullets || []), 'New achievement'];
    handleContentChange('experience', list);
  };

  const removeExpBullet = (expIndex, bulletIndex) => {
    const list = [...content.experience];
    list[expIndex].bullets = list[expIndex].bullets.filter((_, i) => i !== bulletIndex);
    handleContentChange('experience', list);
  };

  // Education
  const addEducation = () => {
    const newEdu = {
      institution: 'University Name',
      degree: 'Degree',
      field: 'Field of Study',
      startDate: '2019',
      endDate: '2023',
      grade: '',
      highlights: [],
    };
    handleContentChange('education', [...(content.education || []), newEdu]);
  };

  const updateEducation = (index, field, value) => {
    const list = [...(content.education || [])];
    list[index] = { ...list[index], [field]: value };
    handleContentChange('education', list);
  };

  const removeEducation = (index) => {
    const list = content.education.filter((_, i) => i !== index);
    handleContentChange('education', list);
  };

  // Projects
  const addProject = () => {
    const newProj = {
      name: 'Project Name',
      description: 'Brief overview of what this project accomplishes.',
      techStack: ['React', 'Node.js'],
      link: '',
      highlights: ['Key feature or technical milestone achieved.'],
    };
    handleContentChange('projects', [...(content.projects || []), newProj]);
  };

  const updateProject = (index, field, value) => {
    const list = [...(content.projects || [])];
    list[index] = { ...list[index], [field]: value };
    handleContentChange('projects', list);
  };

  const removeProject = (index) => {
    const list = content.projects.filter((_, i) => i !== index);
    handleContentChange('projects', list);
  };

  if (loading) return <PageLoader text="Loading Resume Editor..." />;
  if (!content) return null;

  return (
    <div className="space-y-6 animate-fade-in pb-16 max-w-[1600px] mx-auto">
      {/* Top Action Toolbar */}
      <div
        className={cn(
          'sticky top-16 z-30 -mx-4 md:-mx-8 px-4 md:px-8 py-3.5 backdrop-blur-md border-b flex flex-wrap items-center justify-between gap-3 shadow-sm transition-colors',
          isDark
            ? 'bg-slate-900/90 border-slate-800'
            : 'bg-white/90 border-slate-200'
        )}
      >
        <div className="flex items-center gap-3">
          <Link
            to="/resume-builder"
            className={cn(
              'p-2 rounded-lg border transition-colors',
              isDark
                ? 'border-slate-800 hover:bg-slate-800 text-slate-300'
                : 'border-slate-200 hover:bg-slate-100 text-slate-600'
            )}
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setIsDirty(true);
                }}
                className={cn(
                  'font-bold text-base md:text-lg bg-transparent border-b border-transparent hover:border-slate-400 focus:border-brand-500 focus:outline-none transition-colors px-1',
                  isDark ? 'text-slate-100' : 'text-slate-900'
                )}
              />
              {isDirty && (
                <span className="text-2xs font-medium px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Unsaved changes
                </span>
              )}
            </div>
            <p className={cn('text-xs px-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
              Target Role: <span className="font-medium text-brand-400">{resumeData.targetRole}</span>
            </p>
          </div>
        </div>

        {/* Center: Template & View Controls */}
        <div className="flex items-center gap-2">
          {/* Template Switcher */}
          <div
            className={cn(
              'flex items-center p-1 rounded-xl border text-xs font-medium',
              isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-100 border-slate-200'
            )}
          >
            {['modern', 'classic', 'minimal'].map((tpl) => (
              <button
                key={tpl}
                onClick={() => {
                  setTemplate(tpl);
                  setIsDirty(true);
                }}
                className={cn(
                  'px-3 py-1.5 rounded-lg capitalize transition-all',
                  template === tpl
                    ? 'bg-brand-600 text-white shadow-sm font-semibold'
                    : isDark
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                {tpl}
              </button>
            ))}
          </div>

          {/* View Mode Toggle (Mobile / Desktop) */}
          <div
            className={cn(
              'hidden md:flex items-center p-1 rounded-xl border text-xs font-medium',
              isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-100 border-slate-200'
            )}
          >
            <button
              onClick={() => setViewMode('split')}
              title="Split View"
              className={cn(
                'p-1.5 rounded-lg transition-all',
                viewMode === 'split'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900'
              )}
            >
              <Columns size={16} />
            </button>
            <button
              onClick={() => setViewMode('edit')}
              title="Editor Only"
              className={cn(
                'p-1.5 rounded-lg transition-all',
                viewMode === 'edit'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900'
              )}
            >
              <Edit3 size={16} />
            </button>
            <button
              onClick={() => setViewMode('preview')}
              title="Preview Only"
              className={cn(
                'p-1.5 rounded-lg transition-all',
                viewMode === 'preview'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900'
              )}
            >
              <Eye size={16} />
            </button>
          </div>
        </div>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            disabled={saving || !isDirty}
            className={cn(
              'flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border transition-all',
              isDirty
                ? isDark
                  ? 'bg-brand-500/20 text-brand-300 border-brand-500/40 hover:bg-brand-500/30'
                  : 'bg-brand-50 text-brand-600 border-brand-300 hover:bg-brand-100'
                : 'opacity-50 cursor-not-allowed border-transparent text-slate-400'
            )}
          >
            {saving ? <ButtonLoader /> : <Save size={14} />}
            <span>Save</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className={cn(
              'flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-md transition-all',
              'bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500'
            )}
          >
            {downloading ? <ButtonLoader /> : <Download size={14} />}
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Main Workspace: Split or Full */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: EDIT FORM */}
        {(viewMode === 'split' || viewMode === 'edit') && (
          <div
            className={cn(
              'space-y-6',
              viewMode === 'split' ? 'lg:col-span-5' : 'lg:col-span-12'
            )}
          >
            {/* Editor Sub-nav Tabs */}
            <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-none border-b border-slate-800/40">
              {[
                { id: 'contact', label: 'Contact' },
                { id: 'summary', label: 'Summary' },
                { id: 'skills', label: 'Skills' },
                { id: 'experience', label: 'Experience' },
                { id: 'education', label: 'Education' },
                { id: 'projects', label: 'Projects' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all',
                    activeTab === tab.id
                      ? 'bg-brand-600 text-white shadow'
                      : isDark
                      ? 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB CONTENT: CONTACT */}
            {activeTab === 'contact' && (
              <div
                className={cn(
                  'p-5 rounded-2xl border space-y-4 shadow-sm',
                  isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
                )}
              >
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Mail size={15} className="text-brand-400" />
                  Header & Contact Information
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-slate-400 block mb-1">Full Name</label>
                    <input
                      type="text"
                      value={content.name || ''}
                      onChange={(e) => handleContentChange('name', e.target.value)}
                      className={cn(
                        'w-full px-3 py-2 text-sm rounded-lg border focus:ring-2 focus:ring-brand-500 focus:outline-none',
                        isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1">Email</label>
                      <input
                        type="email"
                        value={content.contact?.email || ''}
                        onChange={(e) => handleNestedChange('contact', 'email', e.target.value)}
                        className={cn(
                          'w-full px-3 py-2 text-sm rounded-lg border focus:ring-2 focus:ring-brand-500 focus:outline-none',
                          isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                        )}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1">Phone</label>
                      <input
                        type="text"
                        value={content.contact?.phone || ''}
                        onChange={(e) => handleNestedChange('contact', 'phone', e.target.value)}
                        className={cn(
                          'w-full px-3 py-2 text-sm rounded-lg border focus:ring-2 focus:ring-brand-500 focus:outline-none',
                          isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                        )}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1">Location</label>
                      <input
                        type="text"
                        value={content.contact?.location || ''}
                        onChange={(e) => handleNestedChange('contact', 'location', e.target.value)}
                        className={cn(
                          'w-full px-3 py-2 text-sm rounded-lg border focus:ring-2 focus:ring-brand-500 focus:outline-none',
                          isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                        )}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1">LinkedIn</label>
                      <input
                        type="text"
                        value={content.contact?.linkedin || ''}
                        onChange={(e) => handleNestedChange('contact', 'linkedin', e.target.value)}
                        className={cn(
                          'w-full px-3 py-2 text-sm rounded-lg border focus:ring-2 focus:ring-brand-500 focus:outline-none',
                          isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                        )}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1">GitHub</label>
                      <input
                        type="text"
                        value={content.contact?.github || ''}
                        onChange={(e) => handleNestedChange('contact', 'github', e.target.value)}
                        className={cn(
                          'w-full px-3 py-2 text-sm rounded-lg border focus:ring-2 focus:ring-brand-500 focus:outline-none',
                          isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                        )}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1">Portfolio / Website</label>
                      <input
                        type="text"
                        value={content.contact?.portfolio || ''}
                        onChange={(e) => handleNestedChange('contact', 'portfolio', e.target.value)}
                        className={cn(
                          'w-full px-3 py-2 text-sm rounded-lg border focus:ring-2 focus:ring-brand-500 focus:outline-none',
                          isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                        )}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: SUMMARY */}
            {activeTab === 'summary' && (
              <div
                className={cn(
                  'p-5 rounded-2xl border space-y-4 shadow-sm',
                  isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
                )}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <Sparkles size={15} className="text-brand-400" />
                    Professional Summary
                  </h3>
                  <span className="text-2xs text-slate-400">Tailored to {resumeData.targetRole}</span>
                </div>
                <textarea
                  rows={6}
                  value={content.summary || ''}
                  onChange={(e) => handleContentChange('summary', e.target.value)}
                  placeholder="Compelling 3-4 sentence professional summary highlighting impact, tech stack, and role fit..."
                  className={cn(
                    'w-full p-3 text-sm rounded-lg border focus:ring-2 focus:ring-brand-500 focus:outline-none leading-relaxed',
                    isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  )}
                />
              </div>
            )}

            {/* TAB CONTENT: SKILLS */}
            {activeTab === 'skills' && (
              <div
                className={cn(
                  'p-5 rounded-2xl border space-y-4 shadow-sm',
                  isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
                )}
              >
                <h3 className="text-sm font-bold">Skills (comma-separated)</h3>
                <p className="text-xs text-slate-400">
                  Add or edit your key hard & soft skills. These are automatically formatted as clean chips on the resume.
                </p>
                <textarea
                  rows={4}
                  value={(content.skills || []).join(', ')}
                  onChange={(e) => {
                    const arr = e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean);
                    handleContentChange('skills', arr);
                  }}
                  className={cn(
                    'w-full p-3 text-sm rounded-lg border focus:ring-2 focus:ring-brand-500 focus:outline-none',
                    isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  )}
                />
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {(content.skills || []).map((sk, idx) => (
                    <span
                      key={idx}
                      className={cn(
                        'text-xs px-2.5 py-1 rounded-md border flex items-center gap-1',
                        isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-100 border-slate-200 text-slate-800'
                      )}
                    >
                      {sk}
                      <button
                        onClick={() => {
                          const updated = content.skills.filter((_, i) => i !== idx);
                          handleContentChange('skills', updated);
                        }}
                        className="text-slate-400 hover:text-rose-400 ml-0.5"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT: EXPERIENCE */}
            {activeTab === 'experience' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">Work Experience</h3>
                  <button
                    onClick={addExperience}
                    className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-brand-500/10 text-brand-400 hover:bg-brand-500/20 transition-colors"
                  >
                    <Plus size={14} /> Add Role
                  </button>
                </div>

                {(content.experience || []).map((exp, expIdx) => (
                  <div
                    key={expIdx}
                    className={cn(
                      'p-4 rounded-xl border space-y-3 relative',
                      isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
                    )}
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-bold text-brand-400">Position #{expIdx + 1}</span>
                      <button
                        onClick={() => removeExperience(expIdx)}
                        className="text-slate-400 hover:text-rose-400 p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-2xs text-slate-400 block mb-1">Company</label>
                        <input
                          type="text"
                          value={exp.company || ''}
                          onChange={(e) => updateExperience(expIdx, 'company', e.target.value)}
                          className={cn(
                            'w-full px-2.5 py-1.5 text-xs rounded border',
                            isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                          )}
                        />
                      </div>
                      <div>
                        <label className="text-2xs text-slate-400 block mb-1">Title</label>
                        <input
                          type="text"
                          value={exp.title || ''}
                          onChange={(e) => updateExperience(expIdx, 'title', e.target.value)}
                          className={cn(
                            'w-full px-2.5 py-1.5 text-xs rounded border',
                            isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                          )}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-2xs text-slate-400 block mb-1">Start Date</label>
                        <input
                          type="text"
                          value={exp.startDate || ''}
                          onChange={(e) => updateExperience(expIdx, 'startDate', e.target.value)}
                          className={cn(
                            'w-full px-2.5 py-1.5 text-xs rounded border',
                            isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                          )}
                        />
                      </div>
                      <div>
                        <label className="text-2xs text-slate-400 block mb-1">End Date</label>
                        <input
                          type="text"
                          value={exp.endDate || ''}
                          onChange={(e) => updateExperience(expIdx, 'endDate', e.target.value)}
                          className={cn(
                            'w-full px-2.5 py-1.5 text-xs rounded border',
                            isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                          )}
                        />
                      </div>
                      <div>
                        <label className="text-2xs text-slate-400 block mb-1">Location</label>
                        <input
                          type="text"
                          value={exp.location || ''}
                          onChange={(e) => updateExperience(expIdx, 'location', e.target.value)}
                          className={cn(
                            'w-full px-2.5 py-1.5 text-xs rounded border',
                            isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                          )}
                        />
                      </div>
                    </div>

                    {/* Bullet Points */}
                    <div className="space-y-1.5 pt-2">
                      <div className="flex justify-between items-center">
                        <label className="text-2xs font-semibold text-slate-300">Bullet Points</label>
                        <button
                          type="button"
                          onClick={() => addExpBullet(expIdx)}
                          className="text-2xs text-brand-400 hover:underline flex items-center gap-0.5"
                        >
                          <Plus size={11} /> Add Bullet
                        </button>
                      </div>
                      {(exp.bullets || []).map((bullet, bIdx) => (
                        <div key={bIdx} className="flex gap-1.5 items-start">
                          <textarea
                            rows={2}
                            value={bullet}
                            onChange={(e) => updateExpBullet(expIdx, bIdx, e.target.value)}
                            className={cn(
                              'flex-1 p-2 text-xs rounded border focus:outline-none focus:ring-1 focus:ring-brand-500',
                              isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                            )}
                          />
                          <button
                            type="button"
                            onClick={() => removeExpBullet(expIdx, bIdx)}
                            className="text-slate-400 hover:text-rose-400 p-1"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB CONTENT: EDUCATION */}
            {activeTab === 'education' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">Education</h3>
                  <button
                    onClick={addEducation}
                    className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-brand-500/10 text-brand-400 hover:bg-brand-500/20 transition-colors"
                  >
                    <Plus size={14} /> Add Education
                  </button>
                </div>

                {(content.education || []).map((edu, eduIdx) => (
                  <div
                    key={eduIdx}
                    className={cn(
                      'p-4 rounded-xl border space-y-3 relative',
                      isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
                    )}
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-bold text-brand-400">Institution #{eduIdx + 1}</span>
                      <button
                        onClick={() => removeEducation(eduIdx)}
                        className="text-slate-400 hover:text-rose-400 p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-2xs text-slate-400 block mb-1">Institution</label>
                        <input
                          type="text"
                          value={edu.institution || ''}
                          onChange={(e) => updateEducation(eduIdx, 'institution', e.target.value)}
                          className={cn(
                            'w-full px-2.5 py-1.5 text-xs rounded border',
                            isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                          )}
                        />
                      </div>
                      <div>
                        <label className="text-2xs text-slate-400 block mb-1">Degree & Field</label>
                        <input
                          type="text"
                          value={`${edu.degree || ''} in ${edu.field || ''}`}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateEducation(eduIdx, 'degree', val);
                          }}
                          className={cn(
                            'w-full px-2.5 py-1.5 text-xs rounded border',
                            isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                          )}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-2xs text-slate-400 block mb-1">Start Date</label>
                        <input
                          type="text"
                          value={edu.startDate || ''}
                          onChange={(e) => updateEducation(eduIdx, 'startDate', e.target.value)}
                          className={cn(
                            'w-full px-2.5 py-1.5 text-xs rounded border',
                            isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                          )}
                        />
                      </div>
                      <div>
                        <label className="text-2xs text-slate-400 block mb-1">End Date</label>
                        <input
                          type="text"
                          value={edu.endDate || ''}
                          onChange={(e) => updateEducation(eduIdx, 'endDate', e.target.value)}
                          className={cn(
                            'w-full px-2.5 py-1.5 text-xs rounded border',
                            isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                          )}
                        />
                      </div>
                      <div>
                        <label className="text-2xs text-slate-400 block mb-1">Grade / GPA</label>
                        <input
                          type="text"
                          value={edu.grade || ''}
                          onChange={(e) => updateEducation(eduIdx, 'grade', e.target.value)}
                          className={cn(
                            'w-full px-2.5 py-1.5 text-xs rounded border',
                            isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                          )}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB CONTENT: PROJECTS */}
            {activeTab === 'projects' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">Key Projects</h3>
                  <button
                    onClick={addProject}
                    className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-brand-500/10 text-brand-400 hover:bg-brand-500/20 transition-colors"
                  >
                    <Plus size={14} /> Add Project
                  </button>
                </div>

                {(content.projects || []).map((proj, pIdx) => (
                  <div
                    key={pIdx}
                    className={cn(
                      'p-4 rounded-xl border space-y-3 relative',
                      isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
                    )}
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-bold text-brand-400">Project #{pIdx + 1}</span>
                      <button
                        onClick={() => removeProject(pIdx)}
                        className="text-slate-400 hover:text-rose-400 p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-2xs text-slate-400 block mb-1">Project Name</label>
                        <input
                          type="text"
                          value={proj.name || ''}
                          onChange={(e) => updateProject(pIdx, 'name', e.target.value)}
                          className={cn(
                            'w-full px-2.5 py-1.5 text-xs rounded border',
                            isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                          )}
                        />
                      </div>
                      <div>
                        <label className="text-2xs text-slate-400 block mb-1">Live URL / Link</label>
                        <input
                          type="text"
                          value={proj.link || ''}
                          onChange={(e) => updateProject(pIdx, 'link', e.target.value)}
                          placeholder="https://..."
                          className={cn(
                            'w-full px-2.5 py-1.5 text-xs rounded border',
                            isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                          )}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-2xs text-slate-400 block mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={proj.description || ''}
                        onChange={(e) => updateProject(pIdx, 'description', e.target.value)}
                        className={cn(
                          'w-full p-2 text-xs rounded border',
                          isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                        )}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* RIGHT COLUMN: LIVE RESUME CANVAS PREVIEW */}
        {(viewMode === 'split' || viewMode === 'preview') && (
          <div
            className={cn(
              'flex justify-center',
              viewMode === 'split' ? 'lg:col-span-7' : 'lg:col-span-12'
            )}
          >
            {/* A4 Resume Container Canvas */}
            <div
              className={cn(
                'w-full max-w-[800px] min-h-[1050px] p-8 md:p-12 rounded-xl shadow-2xl transition-all border font-sans',
                'bg-white text-slate-900', // Resumes always render crisp white sheet
                template === 'classic' && 'font-serif'
              )}
              style={{
                boxShadow: isDark
                  ? '0 20px 45px -10px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.08)'
                  : '0 20px 45px -10px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05)',
              }}
            >
              {/* ────────────────── TEMPLATE: MODERN ────────────────── */}
              {template === 'modern' && (
                <div className="space-y-6">
                  {/* Header */}
                  <div className="border-b-2 border-blue-600 pb-4">
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                      {content.name || 'Your Name'}
                    </h1>
                    <p className="text-base font-semibold text-blue-600 mt-0.5">
                      {resumeData.targetRole}
                    </p>

                    {/* Contact row */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-xs text-slate-600">
                      {content.contact?.email && (
                        <span className="flex items-center gap-1">
                          <Mail size={12} className="text-blue-600" />
                          {content.contact.email}
                        </span>
                      )}
                      {content.contact?.phone && (
                        <span className="flex items-center gap-1">
                          <Phone size={12} className="text-blue-600" />
                          {content.contact.phone}
                        </span>
                      )}
                      {content.contact?.location && (
                        <span className="flex items-center gap-1">
                          <MapPin size={12} className="text-blue-600" />
                          {content.contact.location}
                        </span>
                      )}
                      {content.contact?.linkedin && (
                        <span className="flex items-center gap-1">
                          <Linkedin size={12} className="text-blue-600" />
                          {content.contact.linkedin}
                        </span>
                      )}
                      {content.contact?.github && (
                        <span className="flex items-center gap-1">
                          <Github size={12} className="text-blue-600" />
                          {content.contact.github}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Summary */}
                  {content.summary && (
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1.5">
                        Professional Summary
                      </h2>
                      <p className="text-xs leading-relaxed text-slate-700 text-justify">
                        {content.summary}
                      </p>
                    </div>
                  )}

                  {/* Skills */}
                  {content.skills?.length > 0 && (
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
                        Core Competencies & Technologies
                      </h2>
                      <div className="flex flex-wrap gap-1.5">
                        {content.skills.map((skill, i) => (
                          <span
                            key={i}
                            className="text-xs font-medium px-2.5 py-0.5 bg-blue-50 text-blue-800 rounded-md border border-blue-200"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Experience */}
                  {content.experience?.length > 0 && (
                    <div className="space-y-4">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600 border-b border-slate-200 pb-1">
                        Work Experience
                      </h2>
                      {content.experience.map((exp, i) => (
                        <div key={i} className="space-y-1">
                          <div className="flex justify-between items-baseline">
                            <h3 className="text-sm font-bold text-slate-900">
                              {exp.title} <span className="font-normal text-slate-600">| {exp.company}</span>
                            </h3>
                            <span className="text-2xs text-slate-500 font-medium">
                              {exp.startDate} – {exp.current ? 'Present' : exp.endDate || 'Present'} {exp.location && `• ${exp.location}`}
                            </span>
                          </div>
                          {exp.bullets?.length > 0 && (
                            <ul className="list-disc list-outside pl-4 space-y-1 text-xs text-slate-700">
                              {exp.bullets.map((b, bIdx) => (
                                <li key={bIdx} className="leading-snug">{b}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Projects */}
                  {content.projects?.length > 0 && (
                    <div className="space-y-3">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600 border-b border-slate-200 pb-1">
                        Projects & Achievements
                      </h2>
                      {content.projects.map((proj, i) => (
                        <div key={i} className="space-y-1">
                          <div className="flex justify-between items-baseline">
                            <h3 className="text-xs font-bold text-slate-900">{proj.name}</h3>
                            {proj.link && (
                              <span className="text-2xs text-blue-600 underline">
                                {proj.link}
                              </span>
                            )}
                          </div>
                          {proj.description && (
                            <p className="text-xs text-slate-600">{proj.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Education */}
                  {content.education?.length > 0 && (
                    <div className="space-y-2">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600 border-b border-slate-200 pb-1">
                        Education
                      </h2>
                      {content.education.map((edu, i) => (
                        <div key={i} className="flex justify-between items-baseline text-xs">
                          <div>
                            <span className="font-bold text-slate-900">{edu.institution}</span>
                            <span className="text-slate-600 ml-1.5">— {edu.degree} {edu.field && `in ${edu.field}`}</span>
                          </div>
                          <span className="text-2xs text-slate-500">
                            {edu.startDate} – {edu.endDate}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ────────────────── TEMPLATE: CLASSIC ────────────────── */}
              {template === 'classic' && (
                <div className="space-y-5 text-slate-900 font-serif">
                  {/* Centered Classic Header */}
                  <div className="text-center border-b border-slate-400 pb-3">
                    <h1 className="text-3xl font-bold tracking-normal uppercase">
                      {content.name || 'Your Name'}
                    </h1>
                    <p className="text-sm italic font-sans text-slate-700 mt-1">
                      {resumeData.targetRole}
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 text-xs font-sans text-slate-600 mt-2">
                      {content.contact?.location && <span>{content.contact.location}</span>}
                      {content.contact?.phone && <span>• {content.contact.phone}</span>}
                      {content.contact?.email && <span>• {content.contact.email}</span>}
                      {content.contact?.linkedin && <span>• {content.contact.linkedin}</span>}
                    </div>
                  </div>

                  {/* Summary */}
                  {content.summary && (
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-0.5 mb-1.5 font-sans">
                        Executive Summary
                      </h2>
                      <p className="text-xs leading-relaxed text-slate-800 text-justify">
                        {content.summary}
                      </p>
                    </div>
                  )}

                  {/* Skills */}
                  {content.skills?.length > 0 && (
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-0.5 mb-1.5 font-sans">
                        Core Competencies
                      </h2>
                      <p className="text-xs leading-relaxed text-slate-800 font-sans">
                        {content.skills.join('  •  ')}
                      </p>
                    </div>
                  )}

                  {/* Experience */}
                  {content.experience?.length > 0 && (
                    <div className="space-y-3.5">
                      <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-0.5 font-sans">
                        Professional Experience
                      </h2>
                      {content.experience.map((exp, i) => (
                        <div key={i} className="space-y-1">
                          <div className="flex justify-between items-baseline font-sans">
                            <span className="font-bold text-xs text-slate-900">
                              {exp.company}
                            </span>
                            <span className="text-2xs italic text-slate-600">
                              {exp.startDate} – {exp.current ? 'Present' : exp.endDate || 'Present'}
                            </span>
                          </div>
                          <div className="text-xs italic text-slate-700 font-sans">
                            {exp.title} {exp.location && `(${exp.location})`}
                          </div>
                          {exp.bullets?.length > 0 && (
                            <ul className="list-disc list-outside pl-4 space-y-1 text-xs text-slate-800 font-serif">
                              {exp.bullets.map((b, bIdx) => (
                                <li key={bIdx} className="leading-snug">{b}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Education */}
                  {content.education?.length > 0 && (
                    <div className="space-y-2">
                      <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-0.5 font-sans">
                        Education
                      </h2>
                      {content.education.map((edu, i) => (
                        <div key={i} className="flex justify-between items-baseline text-xs font-sans">
                          <div>
                            <span className="font-bold">{edu.institution}</span>
                            <span className="italic ml-2">— {edu.degree} in {edu.field}</span>
                          </div>
                          <span className="text-2xs text-slate-600">{edu.startDate} – {edu.endDate}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ────────────────── TEMPLATE: MINIMAL ────────────────── */}
              {template === 'minimal' && (
                <div className="space-y-6 text-slate-900">
                  {/* Clean Minimal Header */}
                  <div>
                    <h1 className="text-2xl font-light tracking-widest uppercase text-slate-900">
                      {content.name || 'Your Name'}
                    </h1>
                    <p className="text-xs font-mono uppercase tracking-widest text-emerald-700 mt-1">
                      // {resumeData.targetRole}
                    </p>
                    <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-500 mt-2">
                      {content.contact?.email && <span>{content.contact.email}</span>}
                      {content.contact?.phone && <span>{content.contact.phone}</span>}
                      {content.contact?.location && <span>{content.contact.location}</span>}
                    </div>
                  </div>

                  {/* Summary */}
                  {content.summary && (
                    <div className="pt-2">
                      <p className="text-xs leading-relaxed text-slate-700">
                        {content.summary}
                      </p>
                    </div>
                  )}

                  {/* Skills */}
                  {content.skills?.length > 0 && (
                    <div>
                      <h2 className="text-2xs font-mono uppercase tracking-widest text-slate-400 mb-2">
                        SKILLS
                      </h2>
                      <div className="flex flex-wrap gap-1">
                        {content.skills.map((skill, i) => (
                          <span
                            key={i}
                            className="text-2xs font-mono px-2 py-0.5 bg-slate-100 text-slate-700 rounded"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Experience */}
                  {content.experience?.length > 0 && (
                    <div className="space-y-4">
                      <h2 className="text-2xs font-mono uppercase tracking-widest text-slate-400">
                        EXPERIENCE
                      </h2>
                      {content.experience.map((exp, i) => (
                        <div key={i} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-semibold text-slate-900">{exp.title}</span>
                            <span className="font-mono text-2xs text-slate-400">
                              {exp.startDate} – {exp.current ? 'Present' : exp.endDate || 'Present'}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500">{exp.company}</div>
                          {exp.bullets?.length > 0 && (
                            <ul className="space-y-1 text-xs text-slate-600 pl-3 border-l border-slate-200">
                              {exp.bullets.map((b, bIdx) => (
                                <li key={bIdx}>{b}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Education */}
                  {content.education?.length > 0 && (
                    <div className="space-y-2">
                      <h2 className="text-2xs font-mono uppercase tracking-widest text-slate-400">
                        EDUCATION
                      </h2>
                      {content.education.map((edu, i) => (
                        <div key={i} className="flex justify-between text-xs">
                          <div>
                            <span className="font-medium text-slate-800">{edu.institution}</span>
                            <span className="text-slate-500 ml-1.5">({edu.degree})</span>
                          </div>
                          <span className="font-mono text-2xs text-slate-400">
                            {edu.startDate} – {edu.endDate}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
