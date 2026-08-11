import { KnowledgeBaseEntry, VisionAnalysisResult, NlpExtractionResult } from '../types';

export interface SafetyValidationResult {
  isSafeToProceed: boolean;
  requiresExpertConfirmation: boolean;
  validatedSafetyNotes: string[];
  safetyWarnings: string[];
}

export function validateSafety(
  visionResult: VisionAnalysisResult | null,
  nlpResult: NlpExtractionResult | null,
  kbEntry: KnowledgeBaseEntry | null
): SafetyValidationResult {
  const safetyNotes: string[] = kbEntry ? [...kbEntry.safetyNotes] : [];
  const warnings: string[] = [];
  let requiresExpert = kbEntry?.requiresExpertConfirmation || false;

  // Rule 1: Check image quality & confidence
  if (visionResult) {
    if (visionResult.confidenceScore < 0.6) {
      requiresExpert = true;
      warnings.push(
        'AI confidence is below 60%. This diagnosis is an initial estimate. Please verify with a local agricultural officer.'
      );
    }
    if (visionResult.imageQuality === 'blurry' || visionResult.imageQuality === 'dark') {
      warnings.push('The uploaded image was somewhat blurry or dark. For best results, take a photo in clear daylight.');
    }
    if (!visionResult.isPlantImage) {
      warnings.push('The uploaded image does not clearly show a crop leaf or plant. Please upload a clear photo of the damaged leaf.');
    }
  }

  // Rule 2: Mandatory safety disclaimers
  safetyNotes.push(
    'Always read chemical product labels for exact dosage and pre-harvest safety interval instructions.'
  );
  safetyNotes.push(
    'Wear protective mask, goggles, and gloves while preparing or applying crop sprays.'
  );

  return {
    isSafeToProceed: true,
    requiresExpertConfirmation: requiresExpert,
    validatedSafetyNotes: Array.from(new Set(safetyNotes)),
    safetyWarnings: warnings,
  };
}
