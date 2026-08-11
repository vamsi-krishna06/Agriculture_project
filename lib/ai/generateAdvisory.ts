import { GoogleGenerativeAI } from '@google/generative-ai';
import { DecisionEngineResult, SupportedLanguage } from '../types';

export async function generateMultilingualAdvisory(
  recommendation: DecisionEngineResult,
  targetLang: SupportedLanguage
): Promise<DecisionEngineResult> {
  // If target is English or API key missing, return recommendation directly
  const apiKey = process.env.GEMINI_API_KEY;

  if (targetLang === 'en' || !apiKey || apiKey === 'AIzaSyDummyKeyForDevelopment') {
    return recommendation;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are an expert agricultural extension officer translating an agricultural advisory for an Indian farmer.
Target Language Code: "${targetLang}" (hi = Hindi, te = Telugu, ta = Tamil).

Translate the following structured recommendation into ${targetLang}.
CRITICAL RULES:
1. Preserve all exact chemical names, brand numbers, percentages (e.g. 75% WP, 2g/liter), time windows (e.g. 4 hours, 7 AM), and temperature/wind numbers exactly.
2. Output ONLY a valid JSON object matching the exact structure with no markdown or additional text:

Original JSON:
${JSON.stringify(recommendation, null, 2)}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanedText);

    return {
      ...recommendation,
      localizedIssueName: parsed.localizedIssueName || recommendation.localizedIssueName,
      treatmentSteps: Array.isArray(parsed.treatmentSteps) ? parsed.treatmentSteps : recommendation.treatmentSteps,
      safetyNotes: Array.isArray(parsed.safetyNotes) ? parsed.safetyNotes : recommendation.safetyNotes,
      whyExplanation: Array.isArray(parsed.whyExplanation) ? parsed.whyExplanation : recommendation.whyExplanation,
    };
  } catch (e) {
    console.error('Advisory translation error:', e);
    return recommendation;
  }
}
