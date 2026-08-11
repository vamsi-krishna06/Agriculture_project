'use client';

import React from 'react';
import { Sprout, Globe } from 'lucide-react';
import { SupportedLanguage } from '@/lib/types';
import translations from '@/data/translations.json';

interface HeaderProps {
  currentLang: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
}

const LANGUAGES: Array<{ code: SupportedLanguage; name: string; native: string }> = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
];

export default function Header({ currentLang, onLanguageChange }: HeaderProps) {
  const t = translations[currentLang] || translations.en;

  return (
    <header className="sticky top-0 z-40 bg-emerald-800 text-white shadow-md border-b border-emerald-700">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-700/80 rounded-xl border border-emerald-600/50 shadow-inner flex items-center justify-center">
            <Sprout className="w-6 h-6 text-emerald-300 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
              {t.appName}
              <span className="bg-amber-500 text-emerald-950 text-[10px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider">
                MVP
              </span>
            </h1>
            <p className="text-xs text-emerald-200 font-medium hidden sm:block">
              {t.tagline}
            </p>
          </div>
        </div>

        {/* Language Selector */}
        <div className="flex items-center gap-2">
          <div className="relative flex items-center bg-emerald-900/90 border border-emerald-600/60 rounded-xl px-3 py-1.5 shadow-sm hover:border-emerald-400 transition-colors">
            <Globe className="w-4 h-4 text-emerald-300 mr-2 shrink-0" />
            <select
              aria-label="Select Language"
              value={currentLang}
              onChange={(e) => onLanguageChange(e.target.value as SupportedLanguage)}
              className="bg-transparent text-white font-semibold text-sm focus:outline-none cursor-pointer pr-1"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                  {lang.native} ({lang.name})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </header>
  );
}
