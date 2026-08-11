'use client';

import React, { useRef, useState } from 'react';
import { Upload, Camera, Trash2, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { SupportedLanguage } from '@/lib/types';
import translations from '@/data/translations.json';

interface ImageUploaderProps {
  currentLang: SupportedLanguage;
  imageFile: File | null;
  imagePreview: string | null;
  onImageSelected: (file: File | null, previewUrl: string | null) => void;
}

export default function ImageUploader({
  currentLang,
  imageFile,
  imagePreview,
  onImageSelected,
}: ImageUploaderProps) {
  const t = translations[currentLang] || translations.en;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image size should be under 10MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      onImageSelected(file, reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = () => {
    onImageSelected(null, null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
            1
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              {t.step1Title}
            </h2>
            <p className="text-xs text-slate-500">{t.step1Sub}</p>
          </div>
        </div>
      </div>

      {/* Inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
        id="file-upload-input"
      />
      <input
        type="file"
        ref={cameraInputRef}
        onChange={handleFileChange}
        accept="image/*"
        capture="environment"
        className="hidden"
        id="camera-upload-input"
      />

      {/* Preview or Upload Area */}
      {imagePreview ? (
        <div className="relative rounded-xl overflow-hidden border-2 border-emerald-500/60 bg-slate-900 shadow-md">
          <img
            src={imagePreview}
            alt="Crop leaf preview"
            className="w-full h-64 object-cover"
          />
          <div className="absolute top-3 right-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="bg-slate-900/80 hover:bg-slate-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg backdrop-blur-md border border-white/20 transition-all flex items-center gap-1.5 shadow"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              {t.changePhotoBtn}
            </button>
            <button
              type="button"
              onClick={handleRemove}
              aria-label="Remove image"
              className="bg-rose-600/90 hover:bg-rose-600 text-white p-1.5 rounded-lg backdrop-blur-md transition-all shadow"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <div className="absolute bottom-3 left-3 bg-emerald-950/80 backdrop-blur-md px-3 py-1 rounded-lg border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            Photo ready for analysis
          </div>
        </div>
      ) : (
        <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-6 bg-slate-50/70 text-center transition-colors">
          <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
            <Upload className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-800 mb-1">
            Tap to upload crop leaf photo
          </p>
          <p className="text-xs text-slate-500 mb-4">
            Supports JPG, PNG, WebP (Up to 10MB)
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4" />
              {t.uploadBtn}
            </button>

            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="w-full sm:w-auto bg-slate-800 hover:bg-slate-900 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" />
              {t.takePhotoBtn}
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 text-rose-700 bg-rose-50 border border-rose-200 text-xs p-3 rounded-xl">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
