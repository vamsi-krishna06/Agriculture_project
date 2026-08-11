'use client';

import React, { useState } from 'react';
import { MessageSquare, Send, Sparkles, CloudSun, Loader2, Bot, User } from 'lucide-react';
import { SupportedLanguage, DecisionEngineResult, LocationData } from '@/lib/types';
import translations from '@/data/translations.json';

interface FollowUpChatProps {
  currentLang: SupportedLanguage;
  previousDiagnosis: DecisionEngineResult;
  location: LocationData | null;
}

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  weatherRefreshed?: boolean;
}

export default function FollowUpChat({
  currentLang,
  previousDiagnosis,
  location,
}: FollowUpChatProps) {
  const t = translations[currentLang] || translations.en;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [loading, setLoading] = useState(false);

  const chips = [
    t.chipSprayTomorrow,
    t.chipWhyHappen,
    t.chipIsSerious,
    t.chipOrganic,
  ];

  const handleAsk = async (questionText: string) => {
    if (!questionText.trim() || loading) return;

    const userMsg: ChatMessage = { sender: 'user', text: questionText };
    setMessages((prev) => [...prev, userMsg]);
    setInputQuestion('');
    setLoading(true);

    try {
      const res = await fetch('/api/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: questionText,
          language: currentLang,
          previousDiagnosis,
          location: location || undefined,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: data.answer,
            weatherRefreshed: data.weatherRefreshed,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: 'Sorry, I had trouble processing that question. Please try asking again.',
          },
        ]);
      }
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'Error connecting to assistant server.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
          <MessageSquare className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900">{t.followUpTitle}</h3>
          <p className="text-xs text-slate-500">Ask follow-up questions about timing, causes, or organic care</p>
        </div>
      </div>

      {/* Suggested Chips */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500" />
          Suggested Questions:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {chips.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleAsk(chip)}
              disabled={loading}
              className="text-xs bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 font-medium px-3 py-1.5 rounded-xl border border-slate-200 transition-colors cursor-pointer disabled:opacity-50"
            >
              💬 {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Log */}
      {messages.length > 0 && (
        <div className="space-y-3 max-h-60 overflow-y-auto p-3 bg-slate-50 rounded-xl border border-slate-200/80">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-7 h-7 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-emerald-700 text-white font-medium rounded-tr-none shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                }`}
              >
                {msg.weatherRefreshed && (
                  <div className="flex items-center gap-1 text-[10px] text-amber-600 font-bold mb-1 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 w-fit">
                    <CloudSun className="w-3 h-3" />
                    Fresh Weather Retest Applied
                  </div>
                )}
                {msg.text}
              </div>
              {msg.sender === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500 bg-white p-3 rounded-xl border border-slate-200 w-fit">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
              <span>Thinking and checking agricultural data...</span>
            </div>
          )}
        </div>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk(inputQuestion);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={inputQuestion}
          onChange={(e) => setInputQuestion(e.target.value)}
          placeholder={t.followUpPlaceholder}
          className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !inputQuestion.trim()}
          className="bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white px-4 py-2.5 rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          {t.sendFollowUp}
        </button>
      </form>
    </div>
  );
}
