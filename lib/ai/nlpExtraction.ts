import { GoogleGenerativeAI } from '@google/generative-ai';
import { NlpExtractionResult } from '../types';

export async function extractSymptomsFromText(farmerText: string): Promise<NlpExtractionResult> {
  if (!farmerText || !farmerText.trim()) {
    return {
      cropMentioned: null,
      symptomsMentioned: [],
      durationMentioned: null,
      irrigationMentioned: null,
      previousTreatmentMentioned: null,
      questionAsked: null,
      userIntent: 'disease_diagnosis',
    };
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'AIzaSyDummyKeyForDevelopment') {
    // Basic local keyword parsing fallback if key is unavailable
    const lower = farmerText.toLowerCase();
    let crop: string | null = null;
    if (lower.includes('tomato') || lower.includes('టమాటా') || lower.includes('टमाटर') || lower.includes('தக்காளி')) crop = 'Tomato';
    if (lower.includes('rice') || lower.includes('వరి') || lower.includes('धान') || lower.includes('நெல்')) crop = 'Rice';

    return {
      cropMentioned: crop,
      symptomsMentioned: ['Leaf spot / yellowing mentioned by farmer'],
      durationMentioned: lower.includes('day') || lower.includes('రోజు') || lower.includes('दिन') ? 'Recent days' : null,
      irrigationMentioned: null,
      previousTreatmentMentioned: null,
      questionAsked: lower.includes('spray') || lower.includes('మందు') || lower.includes('दवा') ? 'When to spray treatment?' : null,
      userIntent: 'disease_diagnosis',
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are a multilingual NLP information extraction tool for Indian agricultural farmers.
Analyze the following text input (which may be in English, Hindi, Telugu, Tamil, or mixed code-switching).
Extract structured facts ONLY into raw valid JSON with no markdown syntax:

Farmer Text: "${farmerText}"

Output JSON schema:
{
  "cropMentioned": "string or null",
  "symptomsMentioned": ["symptom 1", "symptom 2"],
  "durationMentioned": "string or null",
  "irrigationMentioned": "string or null",
  "previousTreatmentMentioned": "string or null",
  "questionAsked": "string or null",
  "userIntent": "disease_diagnosis" | "timing_query" | "general_advice"
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanedText);

    return {
      cropMentioned: parsed.cropMentioned || null,
      symptomsMentioned: Array.isArray(parsed.symptomsMentioned) ? parsed.symptomsMentioned : [],
      durationMentioned: parsed.durationMentioned || null,
      irrigationMentioned: parsed.irrigationMentioned || null,
      previousTreatmentMentioned: parsed.previousTreatmentMentioned || null,
      questionAsked: parsed.questionAsked || null,
      userIntent: parsed.userIntent || 'disease_diagnosis',
    };
  } catch (error) {
    console.error('Gemini NLP extraction error:', error);
    return {
      cropMentioned: null,
      symptomsMentioned: ['Symptom described by farmer'],
      durationMentioned: null,
      irrigationMentioned: null,
      previousTreatmentMentioned: null,
      questionAsked: null,
      userIntent: 'disease_diagnosis',
    };
  }
}
