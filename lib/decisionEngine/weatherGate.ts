import { WeatherData, WeatherGateResult, WeatherGateStatus, SupportedLanguage } from '../types';

export function evaluateWeatherGate(
  constraints: {
    rainFreeHoursRequired: number;
    maxWindSpeedKmh: number;
    humidityThresholdPercent: number;
    idealTimeOfDay: string;
  },
  weather: WeatherData | null
): WeatherGateResult {
  if (!weather) {
    return {
      status: 'NO_LOCATION',
      statusText: {
        en: 'LOCATION NEEDED FOR TIMING',
        hi: 'सही समय बताने के लिए स्थान आवश्यक है',
        te: 'సరియైన సమయం కోసం లొకేషన్ అవసరం',
        ta: 'சரியான நேரத்தை அறிய இருப்பிடம் தேவை',
      },
      reason: 'Weather timing could not be verified because location is unavailable.',
      recommendedWindow: 'Check local weather before applying spray treatments.',
      rainRiskWindowHours: null,
      weatherEvidence: ['Location not provided — could not fetch live forecast.'],
    };
  }

  const rainRequired = constraints.rainFreeHoursRequired || 4;
  const maxWind = constraints.maxWindSpeedKmh || 18;

  // Inspect hourly forecast for rain
  const hourly = weather.hourlyForecast || [];
  let rainExpectedHourIndex: number | null = null;

  for (let i = 0; i < Math.min(24, hourly.length); i++) {
    if (hourly[i].rainProb >= 40 || hourly[i].precipitation > 0.5) {
      rainExpectedHourIndex = i;
      break;
    }
  }

  const currentRainRisk = weather.rainProbability >= 40 || weather.precipitationNext24h > 2.0;
  const currentWindRisk = weather.windSpeedKmh > maxWind;

  let status: WeatherGateStatus = 'SAFE_TO_ACT';
  let reason = 'Weather conditions are clear and suitable for application.';
  let recommendedWindow = 'Today within the next 4 hours (Early morning or late afternoon)';

  const weatherEvidence: string[] = [
    `Current rain probability: ${weather.rainProbability}%`,
    `Current wind speed: ${weather.windSpeedKmh} km/h (Max safe limit: ${maxWind} km/h)`,
    `Treatment requires a ${rainRequired}-hour dry window after application.`,
  ];

  if (currentRainRisk || (rainExpectedHourIndex !== null && rainExpectedHourIndex < rainRequired)) {
    status = 'WAIT_RAIN';
    reason = `Rain expected within ${rainExpectedHourIndex !== null ? rainExpectedHourIndex + 1 : '4'} hours. Spraying now will wash away treatment.`;
    recommendedWindow = 'Tomorrow morning (6:00 AM - 10:00 AM) after rain passes and leaves dry.';
    weatherEvidence.push(`High rain risk detected in the upcoming ${rainRequired}-hour application window.`);
  } else if (currentWindRisk) {
    status = 'WAIT_WIND';
    reason = `Current wind speed (${weather.windSpeedKmh} km/h) exceeds safe threshold (${maxWind} km/h), causing chemical drift.`;
    recommendedWindow = 'Late afternoon or early tomorrow morning when winds subside.';
    weatherEvidence.push(`High wind speed causes spray drift and reduces treatment efficacy.`);
  }

  const statusText: Record<SupportedLanguage, string> = {
    en:
      status === 'SAFE_TO_ACT'
        ? '🟢 SAFE TO ACT NOW'
        : status === 'WAIT_RAIN'
        ? '🟡 WAIT BEFORE ACTING — RAIN EXPECTED'
        : status === 'WAIT_WIND'
        ? '🟡 WAIT BEFORE ACTING — HIGH WIND'
        : '🔴 WEATHER UNFAVORABLE',
    hi:
      status === 'SAFE_TO_ACT'
        ? '🟢 अभी उपचार करना सुरक्षित है'
        : status === 'WAIT_RAIN'
        ? '🟡 रुकें — बारिश की संभावना है'
        : status === 'WAIT_WIND'
        ? '🟡 रुकें — तेज हवा चल रही है'
        : '🔴 मौसम अनुकूल नहीं है',
    te:
      status === 'SAFE_TO_ACT'
        ? '🟢 ఇప్పుడు మందు పిచికారీ చేయడం సురక్షితం'
        : status === 'WAIT_RAIN'
        ? '🟡 ఆగండి — వర్షం పడే అవకాశం ఉంది'
        : status === 'WAIT_WIND'
        ? '🟡 ఆగండి — ఈదురుగాలులు ఉన్నాయి'
        : '🔴 వాతావరణం అనుకూలంగా లేదు',
    ta:
      status === 'SAFE_TO_ACT'
        ? '🟢 இப்போது மருந்து தெளிப்பது பாதுகாப்பானது'
        : status === 'WAIT_RAIN'
        ? '🟡 காத்திருங்கள் — மழை பெய்ய வாய்ப்புள்ளது'
        : status === 'WAIT_WIND'
        ? '🟡 காத்திருங்கள் — பலத்த காற்று வீசுகிறது'
        : '🔴 வானிலை உகந்ததாக இல்லை',
  };

  return {
    status,
    statusText,
    reason,
    recommendedWindow,
    rainRiskWindowHours: rainExpectedHourIndex,
    weatherEvidence,
  };
}
