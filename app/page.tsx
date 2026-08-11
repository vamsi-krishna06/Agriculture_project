'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import StepIndicator from '@/components/StepIndicator';
import ImageUploader from '@/components/ImageUploader';
import ProblemDescription from '@/components/ProblemDescription';
import LocationSelector from '@/components/LocationSelector';
import AdvisoryResult from '@/components/AdvisoryResult';
import FollowUpChat from '@/components/FollowUpChat';
import { SupportedLanguage, LocationData, WeatherData, DecisionEngineResult } from '@/lib/types';
import translations from '@/data/translations.json';
import { Search, Loader2, RefreshCw, AlertCircle, Sparkles, Sprout } from 'lucide-react';

export default function Home() {
  const [currentLang, setCurrentLang] = useState<SupportedLanguage>('en');
  const t = translations[currentLang] || translations.en;

  // Form states
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<LocationData | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);

  // Analysis states
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStepText, setAnalysisStepText] = useState('');
  const [recommendation, setRecommendation] = useState<DecisionEngineResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);

  // Active step helper
  const getActiveStep = () => {
    if (recommendation) return 5;
    if (weather && location) return 4;
    if (description.trim()) return 3;
    if (imageFile) return 2;
    return 1;
  };

  const handleLanguageChange = async (newLang: SupportedLanguage) => {
    setCurrentLang(newLang);
    if (recommendation) {
      // Re-translate existing recommendation without re-running vision analysis
      setTranslating(true);
      try {
        const res = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            recommendation,
            targetLanguage: newLang,
          }),
        });
        const data = await res.json();
        if (data.success && data.recommendation) {
          setRecommendation(data.recommendation);
        }
      } catch (e) {
        console.error('Translation error:', e);
      } finally {
        setTranslating(false);
      }
    }
  };

  const handleAnalyze = async () => {
    setErrorMsg(null);
    if (!imageFile && !description.trim()) {
      setErrorMsg('Please upload a leaf photo or describe the problem to get an advisory.');
      return;
    }

    setAnalyzing(true);
    setAnalysisStepText(t.analyzingVision);

    try {
      const formData = new FormData();
      if (imageFile) formData.append('image', imageFile);
      formData.append('description', description);
      formData.append('language', currentLang);

      if (location) {
        formData.append('latitude', location.latitude.toString());
        formData.append('longitude', location.longitude.toString());
        if (location.locationName) formData.append('locationName', location.locationName);
      }

      setAnalysisStepText(t.analyzingNlp);
      await new Promise((r) => setTimeout(r, 400));

      setAnalysisStepText(t.analyzingWeather);
      await new Promise((r) => setTimeout(r, 400));

      setAnalysisStepText(t.analyzingKb);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (data.success && data.recommendation) {
        setRecommendation(data.recommendation);
        if (data.weather) setWeather(data.weather);
        if (data.location) setLocation(data.location);

        // Scroll smoothly to result
        setTimeout(() => {
          document.getElementById('advisory-result-section')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        setErrorMsg(data.error || 'Unable to process crop image. Please try uploading a clearer leaf photo.');
      }
    } catch (e: any) {
      console.error('Analysis error:', e);
      setErrorMsg('Network error. Please check your connection and try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setDescription('');
    setRecommendation(null);
    setErrorMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header currentLang={currentLang} onLanguageChange={handleLanguageChange} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-6">
        {/* Banner / Explanation */}
        <div className="bg-gradient-to-r from-emerald-800 to-emerald-950 text-white rounded-2xl p-5 shadow-sm space-y-2 border border-emerald-700/60">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            AI Decision Support System for Farmers
          </div>
          <p className="text-sm sm:text-base font-semibold leading-relaxed text-emerald-50">
            "{t.subtitle}"
          </p>
        </div>

        {/* 5-Step Visual Indicator */}
        <StepIndicator currentLang={currentLang} activeStep={getActiveStep()} />

        {/* Input Controls Section */}
        <div className="space-y-6">
          <ImageUploader
            currentLang={currentLang}
            imageFile={imageFile}
            imagePreview={imagePreview}
            onImageSelected={(file, preview) => {
              setImageFile(file);
              setImagePreview(preview);
            }}
          />

          <ProblemDescription
            currentLang={currentLang}
            description={description}
            onDescriptionChange={setDescription}
          />

          <LocationSelector
            currentLang={currentLang}
            location={location}
            weather={weather}
            onLocationAndWeatherUpdated={(loc, w) => {
              setLocation(loc);
              setWeather(w);
            }}
          />

          {errorMsg && (
            <div className="flex items-center gap-2.5 bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl text-xs font-semibold shadow-sm">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 5: Main Action Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={analyzing || translating}
              className="w-full bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-bold text-base sm:text-lg px-6 py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-3 disabled:opacity-70 cursor-pointer"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin text-amber-300" />
                  <span>{analysisStepText || t.analyzing}</span>
                </>
              ) : (
                <>
                  <Search className="w-6 h-6 text-amber-300" />
                  <span>{t.analyzeBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* ADVISORY RESULTS SECTION */}
        {recommendation && (
          <div id="advisory-result-section" className="pt-6 space-y-6 border-t-2 border-slate-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Sprout className="w-5 h-5 text-emerald-700" />
                Agricultural Recommendation
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Start New Check
              </button>
            </div>

            {translating && (
              <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-medium flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Updating advisory language...
              </div>
            )}

            <AdvisoryResult
              currentLang={currentLang}
              recommendation={recommendation}
              onLanguageChange={handleLanguageChange}
            />

            <FollowUpChat
              currentLang={currentLang}
              previousDiagnosis={recommendation}
              location={location}
            />
          </div>
        )}
      </main>

      <footer className="bg-slate-900 text-slate-400 text-xs py-6 border-t border-slate-800 mt-12">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-2">
          <p className="font-semibold text-slate-300">AGRI MITRA AI MVP — Agriculture & Climate Resilience System</p>
          <p className="text-[11px] text-slate-500">
            Built with Next.js, Open-Meteo Weather API, Gemini Vision AI & ICAR Agricultural Rules.
          </p>
        </div>
      </footer>
    </div>
  );
}
