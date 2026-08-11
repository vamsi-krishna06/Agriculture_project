'use client';

import React from 'react';
import { MessageSquare, Sparkles } from 'lucide-react';
import { SupportedLanguage } from '@/lib/types';
import translations from '@/data/translations.json';

interface ProblemDescriptionProps {
  currentLang: SupportedLanguage;
  description: string;
  onDescriptionChange: (val: string) => void;
}

const SAMPLE_HINTS: Record<SupportedLanguage, string[]> = {
  en: [
    'Yellowing leaves with dark spots',
    'Drying leaf edges since 3 days',
    'White powdery substance under leaf',
    'Leaves curling downwards',
  ],
  hi: [
    'पत्तियों पर काले धब्बे और पीलापन',
    '3 दिनों से पत्तियां सूख रही हैं',
    'पत्तियों के पीछे सफेद पाउडर',
    'पत्तियां नीचे की ओर मुड़ रही हैं',
  ],
  te: [
    'ఆకుల మీద నల్ల మచ్చలు మరియు పసుపు రంగు',
    '3 రోజుల నుండి ఆకులు ఎండిపోతున్నాయి',
    'ఆకు వెనుక తెల్లటి పొడి',
    'ఆకులు కిందికి ముడుచుకుంటున్నాయి',
  ],
  ta: [
    'இலைகளில் கருப்பு புள்ளிகள் மற்றும் மஞ்சள் நிறம்',
    '3 நாட்களாக இலைகள் காய்கின்றன',
    'இலைக்கு அடியில் வெள்ளை தூள்',
    'இலைகள் கீழ்நோக்கி சுருளுகின்றன',
  ],
};

export default function ProblemDescription({
  currentLang,
  description,
  onDescriptionChange,
}: ProblemDescriptionProps) {
  const t = translations[currentLang] || translations.en;
  const hints = SAMPLE_HINTS[currentLang] || SAMPLE_HINTS.en;

  const appendHint = (hint: string) => {
    if (!description.trim()) {
      onDescriptionChange(hint);
    } else {
      onDescriptionChange(`${description}, ${hint}`);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
          2
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
            {t.step2Title}
          </h2>
          <p className="text-xs text-slate-500">{t.step2Sub}</p>
        </div>
      </div>

      <div className="relative">
        <textarea
          rows={3}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder={t.descPlaceholder}
          className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none transition-all resize-none"
        />
        <div className="absolute bottom-2.5 right-3 text-[11px] text-slate-400 font-medium">
          {description.length} chars
        </div>
      </div>

      {/* Quick symptom chips */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          <Sparkles className="w-3 h-3 text-amber-500" />
          Quick symptom ideas (Tap to add):
        </div>
        <div className="flex flex-wrap gap-1.5">
          {hints.map((hint, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => appendHint(hint)}
              className="text-xs bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 font-medium px-2.5 py-1 rounded-lg border border-slate-200 transition-colors text-left"
            >
              + {hint}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
