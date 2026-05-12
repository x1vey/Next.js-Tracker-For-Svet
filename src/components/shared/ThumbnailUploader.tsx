"use client";

import { useState, useRef } from "react";
import { Upload, X, Loader2 } from "lucide-react";

interface ThumbnailUploaderProps {
  onUpload: (file: File, label: string) => Promise<void>;
  compact?: boolean;
}

export function ThumbnailUploader({ onUpload, compact = false }: ThumbnailUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    if (!f.type.startsWith("image/")) return;
    setFile(f);
    setLabel(f.name.replace(/\.[^/.]+$/, ""));
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async () => {
    if (!file) return;
    setIsUploading(true);
    await onUpload(file, label);
    setIsUploading(false);
    setFile(null);
    setPreview(null);
    setLabel("");
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setLabel("");
  };

  if (preview && file) {
    return (
      <div className={`bg-surface-container border border-outline-variant rounded-xl overflow-hidden ${compact ? "p-3" : "p-4"}`}>
        <div className="relative">
          <img src={preview} alt="Preview" className="w-full h-32 object-cover rounded-lg" />
          <button
            onClick={reset}
            className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-white rounded-full p-1 hover:bg-black/80 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Label this thumbnail..."
          className="w-full mt-3 bg-[#0f172a] border border-[#334155] text-on-surface rounded-lg px-3 py-2 text-xs focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none transition-all"
        />
        <button
          onClick={handleSubmit}
          disabled={isUploading}
          className="w-full mt-2 bg-primary text-on-primary font-bold text-xs px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isUploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
          {isUploading ? "Uploading..." : "Upload Thumbnail"}
        </button>
      </div>
    );
  }

  return (
    <div
      className={`
        border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200
        ${isDragging
          ? "border-primary bg-primary/5 scale-[1.02]"
          : "border-outline-variant/40 hover:border-primary/40 hover:bg-surface-container/50"
        }
        ${compact ? "p-4" : "p-8"}
      `}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
      />
      <Upload size={compact ? 20 : 28} className="text-on-surface-variant mb-2" />
      <p className={`text-on-surface-variant font-medium ${compact ? "text-[10px]" : "text-xs"}`}>
        Drop thumbnail here or click to browse
      </p>
      <p className="text-outline text-[9px] mt-1">PNG, JPG, WebP up to 5MB</p>
    </div>
  );
}
