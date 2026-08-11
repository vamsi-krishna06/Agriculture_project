import { GoogleGenerativeAI } from '@google/generative-ai';
import { FollowUpRequest, FollowUpResponse, WeatherData } from '../types';
import { fetchWeather } from '../weather/weatherClient';

export async function handleFollowUpQuestion(req: FollowUpRequest): Promise<FollowUpResponse> {
  const { question, language, previousDiagnosis, location } = req;
  const apiKey = process.env.GEMINI_API_KEY;

  const lowerQ = question.toLowerCase();
  const isWeatherSensitive =
    lowerQ.includes('spray') ||
    lowerQ.includes('tomorrow') ||
    lowerQ.includes('rain') ||
    lowerQ.includes('weather') ||
    lowerQ.includes('మందు') ||
    lowerQ.includes('రేపు') ||
    lowerQ.includes('వర్షం') ||
    lowerQ.includes('दवा') ||
    lowerQ.includes('कल') ||
    lowerQ.includes('बारिश') ||
    lowerQ.includes('மழை') ||
    lowerQ.includes('மருந்து');

  let freshWeather: WeatherData | null = null;
  let weatherSummary = '';

  if (isWeatherSensitive && location) {
    try {
      freshWeather = await fetchWeather(location.latitude, location.longitude);
      weatherSummary = `Fresh Weather Checked: Current Temp ${freshWeather.currentTemp}°C, Rain Probability ${freshWeather.rainProbability}%, Wind ${freshWeather.windSpeedKmh} km/h.`;
    } catch (e) {
      console.error('Failed to fetch fresh weather for follow-up:', e);
    }
  }

  if (!apiKey || apiKey === 'AIzaSyDummyKeyForDevelopment') {
    // Helpful offline / fallback answer
    if (isWeatherSensitive) {
      return {
        answer: freshWeather
          ? `Based on fresh live weather (${freshWeather.rainProbability}% rain chance), please check if rain is expected in the next 4 hours. If clear and wind is under 18 km/h, early morning is best.`
          : 'Please check your local weather before spraying. Avoid spraying if rain is expected within 4 hours or if winds are strong.',
        weatherRefreshed: isWeatherSensitive,
        freshWeatherSummary: weatherSummary,
      };
    }

    return {
      answer: `Regarding ${previousDiagnosis.localizedIssueName || previousDiagnosis.issueName}: This issue usually spreads via excess humidity or infected crop residues. Practice sanitation, trim affected lower leaves, and follow proper plant spacing.`,
      weatherRefreshed: false,
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are Agri Mitra AI, a friendly expert agricultural extension assistant for Indian farmers.
Answer the farmer's follow-up question in the requested language: "${language}".

Farmer Question: "${question}"
Crop Issue: "${previousDiagnosis.issueName}" (${previousDiagnosis.localizedIssueName})
Recommended Actions: ${JSON.stringify(previousDiagnosis.treatmentSteps)}
Weather Context: ${weatherSummary || 'No new weather check requested.'}

Instructions:
1. Provide a short, direct, plain-language answer in 2-3 sentences.
2. Do not use technical jargon.
3. If weather-sensitive, emphasize the dry window requirement before spraying.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    return {
      answer: text,
      weatherRefreshed: isWeatherSensitive,
      freshWeatherSummary: weatherSummary,
    };
  } catch (e) {
    console.error('Followup AI error:', e);
    return {
      answer: 'Follow-up advice: Ensure proper field drainage, avoid overhead watering, and consult your local agricultural extension officer if symptoms worsen.',
      weatherRefreshed: false,
    };
  }
}
