'use client';

import React from 'react';
import { Camera, MessageSquare, MapPin, CloudSun, CheckCircle2 } from 'lucide-react';
import { SupportedLanguage } from '@/lib/types';
import translations from '@/data/translations.json';

interface StepIndicatorProps {
  currentLang: SupportedLanguage;
  activeStep: number;
}

export default function StepIndicator({ currentLang, activeStep }: StepIndicatorProps) {
  const t = translations[currentLang] || translations.en;

  const steps = [
    { num: 1, title: t.step1Title, icon: Camera },
    { num: 2, title: t.step2Title, icon: MessageSquare },
    { num: 3, title: t.step3Title, icon: MapPin },
    { num: 4, title: t.step4Title, icon: CloudSun },
  ];

  return (
    <div className="w-full bg-white border border-slate-200 rounded-2xl p-4 shadow-sm mb-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {steps.map((s) => {
          const Icon = s.icon;
          const isComplete = activeStep > s.num;
          const isActive = activeStep === s.num;

          return (
            <div
              key={s.num}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all border ${
                isActive
                  ? 'bg-emerald-50 border-emerald-500 shadow-sm'
                  : isComplete
                  ? 'bg-slate-50 border-slate-200 text-slate-700'
                  : 'bg-slate-50/50 border-slate-100 text-slate-400'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                  isComplete
                    ? 'bg-emerald-600 text-white'
                    : isActive
                    ? 'bg-emerald-700 text-white shadow-sm ring-2 ring-emerald-200'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {isComplete ? <CheckCircle2 className="w-5 h-5" /> : s.num}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-700' : 'text-slate-500'}`} />
                  <span className={`text-xs font-semibold uppercase tracking-wider ${isActive ? 'text-emerald-800' : 'text-slate-500'}`}>
                    STEP {s.num}
                  </span>
                </div>
                <p className={`text-xs font-medium truncate ${isActive ? 'text-emerald-950 font-bold' : 'text-slate-700'}`}>
                  {s.title}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
