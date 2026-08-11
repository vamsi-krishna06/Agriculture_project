'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CloudRain,
  HelpCircle,
  Info,
  ShieldAlert,
  Sparkles,
  ChevronDown,
  ChevronUp,
  FileText,
  Calendar,
  Wind,
  Sprout,
  HeartPulse,
} from 'lucide-react';
import { SupportedLanguage, DecisionEngineResult } from '@/lib/types';
import translations from '@/data/translations.json';

interface AdvisoryResultProps {
  currentLang: SupportedLanguage;
  recommendation: DecisionEngineResult;
  onLanguageChange: (lang: SupportedLanguage) => void;
}

export default function AdvisoryResult({
  currentLang,
  recommendation,
  onLanguageChange,
}: AdvisoryResultProps) {
  const t = translations[currentLang] || translations.en;
  const [showWhyPanel, setShowWhyPanel] = useState(false);

  const { weatherGate } = recommendation;
  const status = weatherGate.status;
  const statusMessage = weatherGate.statusText[currentLang] || weatherGate.statusText.en;

  // Determine badge colors based on weather gate status
  const isSafe = status === 'SAFE_TO_ACT';
  const isWait = status === 'WAIT_RAIN' || status === 'WAIT_WIND';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Weather Action Status Card - MOST PROMINENT TOP BADGE */}
      <div
        className={`rounded-2xl p-5 border-2 shadow-md transition-all ${
          isSafe
            ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
            : isWait
            ? 'bg-amber-50 border-amber-500 text-amber-950'
            : 'bg-slate-100 border-slate-400 text-slate-900'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`p-3 rounded-xl ${
                isSafe
                  ? 'bg-emerald-600 text-white'
                  : isWait
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-700 text-white'
              }`}
            >
              {isSafe ? (
                <CheckCircle2 className="w-7 h-7" />
              ) : isWait ? (
                <Clock className="w-7 h-7 animate-pulse" />
              ) : (
                <AlertTriangle className="w-7 h-7" />
              )}
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 block mb-0.5">
                {t.whenShouldIAct}
              </span>
              <h2 className="text-lg sm:text-xl font-black tracking-tight">{statusMessage}</h2>
            </div>
          </div>
        </div>

        {/* Recommended Action Window */}
        <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-emerald-700 shrink-0" />
          <p className="text-xs sm:text-sm font-semibold text-slate-800">
            <span className="text-slate-500 font-normal">Best Action Window: </span>
            {weatherGate.recommendedWindow}
          </p>
        </div>
      </div>

      {/* Main Advisory Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* CARD 1: WHAT IS WRONG? */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-rose-100 text-rose-700 rounded-lg">
                <HeartPulse className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 tracking-wide uppercase">
                🌱 {t.whatIsWrong}
              </h3>
            </div>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase ${
                recommendation.severity === 'high'
                  ? 'bg-rose-100 text-rose-800'
                  : recommendation.severity === 'moderate'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {recommendation.severity} severity
            </span>
          </div>

          <div>
            <h4 className="text-lg font-bold text-slate-900 leading-tight">
              {recommendation.localizedIssueName}
            </h4>
            <p className="text-xs text-slate-500 italic mt-0.5">
              Scientific/English name: {recommendation.issueName}
            </p>
          </div>

          {/* AI Assessment Confidence Gauge */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">{t.aiSurenessLabel}</span>
              <span className="font-bold text-emerald-700 text-sm">
                {recommendation.confidenceLabel}
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.round(recommendation.confidenceScore * 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 leading-tight">{t.aiSurenessExplanation}</p>
          </div>

          {/* Symptoms List */}
          {recommendation.symptoms.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Observed Symptoms:
              </span>
              <ul className="space-y-1 text-xs text-slate-600">
                {recommendation.symptoms.map((symptom, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>{symptom}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* CARD 2: WHAT SHOULD I DO? */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
              <Sprout className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 tracking-wide uppercase">
              💊 {t.whatShouldIDo}
            </h3>
          </div>

          <div className="space-y-4 max-h-[320px] overflow-y-auto pr-1">
            {recommendation.treatmentSteps.map((cat, idx) => (
              <div key={idx} className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-3.5 space-y-2">
                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider block border-b border-emerald-200 pb-1">
                  {cat.category}
                </span>
                <ul className="space-y-2 text-xs text-slate-800">
                  {cat.steps.map((step, stepIdx) => (
                    <li key={stepIdx} className="flex items-start gap-2">
                      <div className="w-4 h-4 rounded-full bg-emerald-700 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {stepIdx + 1}
                      </div>
                      <span className="font-medium leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="text-[11px] text-slate-400 border-t border-slate-100 pt-2">
            Source: {recommendation.source}
          </div>
        </div>
      </div>

      {/* WHY THIS RECOMMENDATION? - EXPANDABLE ACCORDION */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <button
          type="button"
          onClick={() => setShowWhyPanel(!showWhyPanel)}
          className="w-full p-4 bg-slate-50 hover:bg-slate-100 transition-colors flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-700" />
            <span className="text-sm font-bold text-slate-900">{t.whyThisAdvisory}</span>
          </div>
          {showWhyPanel ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
        </button>

        {showWhyPanel && (
          <div className="p-5 border-t border-slate-200 bg-white space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recommendation.whyExplanation.map((exp, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-xs">
                  <span className="font-bold text-slate-900 block mb-1">{exp.title}</span>
                  <p className="text-slate-600 leading-relaxed">{exp.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SAFETY NOTES & EXTENSION OFFICER WARNING */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
          <span>{t.safetyNotes}</span>
        </div>

        <ul className="space-y-1.5 text-xs text-amber-950 font-medium">
          {recommendation.safetyNotes.map((note, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-amber-600 font-bold">•</span>
              <span>{note}</span>
            </li>
          ))}
        </ul>

        {recommendation.requiresExpertConfirmation && (
          <div className="bg-amber-200/60 p-3 rounded-xl text-xs text-amber-950 font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-800 shrink-0" />
            <span>{t.consultExpertMsg}</span>
          </div>
        )}

        <div className="text-[11px] text-slate-500 pt-1 border-t border-amber-200/60 italic">
          {t.disclaimer}
        </div>
      </div>
    </div>
  );
}
