/**
 * client/src/components/ui/FileDropzone.jsx
 * Drag-and-drop file upload zone using react-dropzone.
 * Accepts PDF and DOCX files up to 5 MB.
 */
import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { cn, formatFileSize } from '@/lib/utils';
import useThemeStore from '@/store/themeStore';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';

const ACCEPTED = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
};

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

export default function FileDropzone({ onFileSelect, selectedFile, onClear, disabled }) {
  const { isDark } = useThemeStore();

  const onDrop = useCallback(
    (acceptedFiles, rejectedFiles) => {
      if (rejectedFiles.length > 0) {
        const err = rejectedFiles[0].errors[0];
        let msg = 'File not accepted.';
        if (err.code === 'file-too-large') msg = 'File exceeds 5 MB limit.';
        if (err.code === 'file-invalid-type') msg = 'Only PDF and DOCX files are supported.';
        alert(msg);
        return;
      }
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxSize: MAX_SIZE,
    maxFiles: 1,
    disabled,
    multiple: false,
  });

  // If a file is already selected, show its details
  if (selectedFile) {
    return (
      <div
        className={cn(
          'glass-card p-5 flex items-center gap-4',
          isDark ? 'bg-brand-500/5 border-brand-500/20' : 'bg-brand-50 border-brand-200'
        )}
      >
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center flex-shrink-0">
          <FileText size={22} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className={cn('text-sm font-semibold truncate', isDark ? 'text-slate-200' : 'text-slate-800')}>
            {selectedFile.name}
          </p>
          <p className={cn('text-xs', isDark ? 'text-slate-400' : 'text-slate-500')}>
            {formatFileSize(selectedFile.size)} · {selectedFile.type?.includes('pdf') ? 'PDF' : 'DOCX'}
          </p>
        </div>
        {onClear && !disabled && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            className={cn(
              'p-2 rounded-lg transition-colors',
              isDark ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-200 text-slate-500'
            )}
          >
            <X size={18} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        'relative rounded-xl border-2 border-dashed p-8 text-center cursor-pointer',
        'transition-all duration-300',
        isDragActive
          ? cn(
              'scale-[1.02]',
              isDark
                ? 'border-brand-500 bg-brand-500/10'
                : 'border-brand-500 bg-brand-50'
            )
          : cn(
              isDark
                ? 'border-slate-600 hover:border-brand-500/50 hover:bg-slate-800/50'
                : 'border-slate-300 hover:border-brand-400 hover:bg-brand-50/50'
            ),
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      <input {...getInputProps()} />

      <div className="flex flex-col items-center gap-3">
        <div
          className={cn(
            'w-14 h-14 rounded-2xl flex items-center justify-center',
            isDragActive
              ? 'bg-brand-500/20 text-brand-400'
              : cn(isDark ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500')
          )}
        >
          <Upload size={24} className={isDragActive ? 'animate-bounce-gentle' : ''} />
        </div>

        <div>
          <p className={cn('text-sm font-semibold', isDark ? 'text-slate-200' : 'text-slate-700')}>
            {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume'}
          </p>
          <p className={cn('text-xs mt-1', isDark ? 'text-slate-400' : 'text-slate-500')}>
            or <span className="text-brand-500 font-medium">browse files</span> · PDF, DOCX up to 5 MB
          </p>
        </div>
      </div>
    </div>
  );
}
