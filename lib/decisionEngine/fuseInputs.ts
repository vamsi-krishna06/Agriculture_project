import {
  VisionAnalysisResult,
  NlpExtractionResult,
  WeatherData,
  SupportedLanguage,
  DecisionEngineResult,
} from '../types';
import { findKnowledgeBaseMatch } from '../knowledgeBase/kbLookup';
import { evaluateWeatherGate } from './weatherGate';
import { validateSafety } from './safetyValidate';

export function fuseInputs(
  visionResult: VisionAnalysisResult,
  nlpResult: NlpExtractionResult,
  weather: WeatherData | null,
  targetLang: SupportedLanguage
): DecisionEngineResult {
  // 1. Determine crop name
  const crop = nlpResult.cropMentioned || visionResult.detectedCrop || 'Tomato';

  // 2. Lookup knowledge base entry
  const kbEntry = findKnowledgeBaseMatch(crop, visionResult.detectedIssue);

  // 3. Evaluate weather gating
  const weatherGateResult = evaluateWeatherGate(kbEntry.weatherConstraints, weather);

  // 4. Validate safety rules
  const safetyResult = validateSafety(visionResult, nlpResult, kbEntry);

  // 5. Build scannable evidence ("Why this recommendation?")
  const whyExplanation = [
    {
      title: '📸 Image Diagnosis Evidence',
      detail: `${visionResult.detectedIssue} (${visionResult.confidenceLabel} confidence). Observed: ${visionResult.symptoms.join(', ')}.`,
    },
    {
      title: '💬 Farmer Description Analysis',
      detail: nlpResult.symptomsMentioned.length > 0
        ? `Reported symptoms: ${nlpResult.symptomsMentioned.join(', ')}.`
        : 'Farmer provided visual description.',
    },
    {
      title: '🌦️ Weather Intelligence',
      detail: weatherGateResult.reason,
    },
    {
      title: '📚 Agricultural Safety Rules',
      detail: `Verified against ICAR & Extension Officer guidance (${kbEntry.source}). Requires ${kbEntry.weatherConstraints.rainFreeHoursRequired}h rain-free window.`,
    },
  ];

  const localizedIssueName =
    kbEntry.localizedNames[targetLang] || kbEntry.localizedNames.en || visionResult.detectedIssue;

  return {
    crop: kbEntry.crop !== 'general' ? kbEntry.crop : crop,
    issueName: kbEntry.issueName,
    localizedIssueName,
    confidenceScore: visionResult.confidenceScore,
    confidenceLabel: visionResult.confidenceLabel,
    severity: visionResult.severity,
    symptoms: Array.from(new Set([...visionResult.symptoms, ...kbEntry.symptoms, ...nlpResult.symptomsMentioned])),
    treatmentSteps: kbEntry.treatmentCategories.map((cat) => ({
      category: cat.type,
      steps: cat.steps,
    })),
    weatherGate: weatherGateResult,
    safetyNotes: safetyResult.validatedSafetyNotes,
    source: kbEntry.source,
    requiresExpertConfirmation: safetyResult.requiresExpertConfirmation,
    whyExplanation,
  };
}
