/**
 * client/src/pages/UploadPage.jsx
 * Resume upload page with drag-and-drop dropzone.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import useThemeStore from '@/store/themeStore';
import { cn } from '@/lib/utils';
import { ButtonLoader } from '@/components/ui/Loader';
import FileDropzone from '@/components/ui/FileDropzone';
import api from '@/lib/axios';

export default function UploadPage() {
  const { isDark } = useThemeStore();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);

      const { data } = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setResult(data.data.resume);
      toast.success('Resume uploaded and parsed!');
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title text-2xl">Upload Resume</h1>
        <p className={cn('text-sm mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
          Upload a PDF or DOCX file. Our AI will extract and structure all your data.
        </p>
      </div>

      <FileDropzone
        onFileSelect={setFile}
        selectedFile={file}
        onClear={() => { setFile(null); setResult(null); }}
        disabled={uploading}
      />

      {file && !result && (
        <button
          onClick={handleUpload}
          disabled={uploading}
          className="btn-primary w-full"
        >
          {uploading ? (
            <ButtonLoader text="Uploading & parsing" />
          ) : (
            <>
              <Upload size={16} /> Upload & Parse Resume
            </>
          )}
        </button>
      )}

      {result && (
        <div className={cn(
          'glass-card p-6 space-y-4',
          isDark ? 'border-emerald-500/30' : 'border-emerald-300'
        )}>
          <div className="flex items-center gap-3">
            <CheckCircle2 size={24} className="text-emerald-400" />
            <div>
              <p className={cn('font-semibold', isDark ? 'text-slate-200' : 'text-slate-700')}>
                Resume Uploaded Successfully!
              </p>
              <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>
                Status: {result.parseStatus} · Parsed Name: {result.parsed?.name || 'N/A'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => navigate('/analysis')}
              className="btn-primary flex-1"
            >
              Run ATS Analysis →
            </button>
            <button
              onClick={() => navigate('/interview')}
              className="btn-secondary flex-1"
            >
              Generate Interview Questions
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
