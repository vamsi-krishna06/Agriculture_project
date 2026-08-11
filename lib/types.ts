export type SupportedLanguage = 'en' | 'hi' | 'te' | 'ta';

export interface LocationData {
  latitude: number;
  longitude: number;
  locationName?: string;
}

export interface WeatherData {
  currentTemp: number; // Celsius
  humidity: number; // %
  rainProbability: number; // %
  windSpeedKmh: number; // km/h
  precipitationNext24h: number; // mm
  hourlyForecast: Array<{
    time: string;
    temp: number;
    rainProb: number;
    precipitation: number;
    windSpeed: number;
  }>;
  fetchedAt: string;
}

export interface VisionAnalysisResult {
  detectedCrop: string;
  detectedIssue: string;
  symptoms: string[];
  severity: 'low' | 'moderate' | 'high' | 'unknown';
  confidenceScore: number; // 0.0 to 1.0
  confidenceLabel: string; // e.g. "78%"
  isPlantImage: boolean;
  imageQuality: 'good' | 'blurry' | 'dark' | 'unclear';
  reasoningSummary?: string;
}

export interface NlpExtractionResult {
  cropMentioned: string | null;
  symptomsMentioned: string[];
  durationMentioned: string | null;
  irrigationMentioned: string | null;
  previousTreatmentMentioned: string | null;
  questionAsked: string | null;
  userIntent: string;
}

export interface KnowledgeBaseEntry {
  id: string;
  crop: string;
  issueName: string;
  localizedNames: Record<SupportedLanguage, string>;
  symptoms: string[];
  treatmentCategories: Array<{
    type: string;
    steps: string[];
  }>;
  weatherConstraints: {
    rainFreeHoursRequired: number;
    maxWindSpeedKmh: number;
    humidityThresholdPercent: number;
    idealTimeOfDay: string;
  };
  safetyNotes: string[];
  source: string;
  requiresExpertConfirmation: boolean;
}

export type WeatherGateStatus = 
  | 'SAFE_TO_ACT'
  | 'WAIT_RAIN'
  | 'WAIT_WIND'
  | 'UNSUITABLE_WEATHER'
  | 'NO_LOCATION';

export interface WeatherGateResult {
  status: WeatherGateStatus;
  statusText: Record<SupportedLanguage, string>;
  reason: string;
  recommendedWindow: string;
  rainRiskWindowHours: number | null;
  weatherEvidence: string[];
}

export interface DecisionEngineResult {
  crop: string;
  issueName: string;
  localizedIssueName: string;
  confidenceScore: number;
  confidenceLabel: string;
  severity: 'low' | 'moderate' | 'high' | 'unknown';
  symptoms: string[];
  treatmentSteps: Array<{
    category: string;
    steps: string[];
  }>;
  weatherGate: WeatherGateResult;
  safetyNotes: string[];
  source: string;
  requiresExpertConfirmation: boolean;
  whyExplanation: Array<{
    title: string;
    detail: string;
  }>;
}

export interface AnalysisResponse {
  success: boolean;
  recommendation: DecisionEngineResult;
  weather: WeatherData | null;
  location: LocationData | null;
  language: SupportedLanguage;
  error?: string;
}

export interface FollowUpRequest {
  question: string;
  language: SupportedLanguage;
  previousDiagnosis: DecisionEngineResult;
  location?: LocationData;
}

export interface FollowUpResponse {
  answer: string;
  weatherRefreshed: boolean;
  freshWeatherSummary?: string;
}
