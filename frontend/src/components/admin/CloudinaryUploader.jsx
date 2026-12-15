import { useRef, useState } from 'react';
import axios from 'axios';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Loader2,
  Trash2,
  UploadCloud,
} from 'lucide-react';

export default function CloudinaryUploader({
  label = 'Upload File',
  value = '',
  onChange,
  accept = 'image/*,application/pdf',
  helperText = 'Drag and drop or click to upload',
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim();
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim();

  const isPdf =
    value?.toLowerCase().includes('.pdf') || accept === 'application/pdf';

  const uploadFile = async (file) => {
    if (!file) return;
    setError('');

    if (!cloudName || !uploadPreset) {
      setError(
        'Missing VITE_CLOUDINARY_CLOUD_NAME or VITE_CLOUDINARY_UPLOAD_PRESET in frontend/.env.'
      );
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);

    setUploading(true);
    setProgress(0);

    try {
      const response = await axios.post(
        `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
        formData,
        {
          onUploadProgress: (event) => {
            if (event.total) {
              setProgress(Math.round((event.loaded * 100) / event.total));
            }
          },
        }
      );

      const secureUrl = response?.data?.secure_url;
      if (!secureUrl) {
        throw new Error('Cloudinary did not return a secure_url.');
      }

      onChange?.(secureUrl);
    } catch (err) {
      setError(
        err?.response?.data?.error?.message ||
          err?.message ||
          'Upload failed. Please try again.'
      );
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      uploadFile(file);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
          {label}
        </span>
        {value && !uploading && (
          <button
            type="button"
            onClick={() => onChange?.('')}
            className="inline-flex items-center gap-1 text-xs text-rose-400 transition-colors hover:text-rose-300"
          >
            <Trash2 className="h-3 w-3" />
            <span>Remove</span>
          </button>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !uploading && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`relative flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-4 text-center transition-colors ${
          dragging
            ? 'border-cyan-400 bg-cyan-500/10'
            : 'border-slate-700 bg-slate-950/60 hover:border-slate-500 hover:bg-slate-900/60'
        } ${uploading ? 'pointer-events-none opacity-80' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={(e) => uploadFile(e.target.files?.[0])}
          className="hidden"
        />

        {uploading ? (
          <div className="w-full max-w-xs space-y-2 py-2">
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-cyan-300">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Uploading to Cloudinary... {progress}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-cyan-400 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5 py-1">
            <UploadCloud className="h-6 w-6 text-cyan-400" />
            <p className="text-xs font-medium text-slate-300">{helperText}</p>
            <p className="font-mono text-[11px] text-slate-500">
              {accept === 'application/pdf' ? 'PDF document' : 'PNG, JPG, WebP, or PDF'}
            </p>
          </div>
        )}
      </div>

      {error && (
        <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-200">
          {error}
        </p>
      )}

      {value && !uploading && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            {isPdf ? (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
                <FileText className="h-5 w-5" />
              </div>
            ) : (
              <img
                src={value}
                alt={label}
                className="h-10 w-10 shrink-0 rounded-lg border border-slate-800 object-cover"
              />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-xs font-medium text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>Uploaded</span>
              </div>
              <p className="truncate font-mono text-[11px] text-slate-400">
                {value}
              </p>
            </div>
          </div>

          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-800 px-2.5 py-1 text-xs text-slate-300 hover:border-slate-700 hover:text-white"
          >
            {isPdf ? (
              <FileText className="h-3.5 w-3.5" />
            ) : (
              <ImageIcon className="h-3.5 w-3.5" />
            )}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}
    </div>
  );
}
