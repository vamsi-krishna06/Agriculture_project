import { NextRequest, NextResponse } from 'next/server';
import { generateMultilingualAdvisory } from '@/lib/ai/generateAdvisory';
import { DecisionEngineResult, SupportedLanguage } from '@/lib/types';
import knowledgeData from '@/data/knowledgeBase.json';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { recommendation, targetLanguage }: { recommendation: DecisionEngineResult; targetLanguage: SupportedLanguage } = body;

    if (!recommendation || !targetLanguage) {
      return NextResponse.json({ error: 'Recommendation and targetLanguage are required.' }, { status: 400 });
    }

    // Lookup local translation in static KB first if available
    const kbItem = (knowledgeData as any[]).find((k) => k.issueName === recommendation.issueName);
    let localizedName = recommendation.localizedIssueName;
    if (kbItem && kbItem.localizedNames && kbItem.localizedNames[targetLanguage]) {
      localizedName = kbItem.localizedNames[targetLanguage];
    }

    const updatedRec: DecisionEngineResult = {
      ...recommendation,
      localizedIssueName: localizedName,
    };

    const translated = await generateMultilingualAdvisory(updatedRec, targetLanguage);

    return NextResponse.json({
      success: true,
      recommendation: translated,
      targetLanguage,
    });
  } catch (error: any) {
    console.error('API /api/translate error:', error);
    return NextResponse.json({ error: error.message || 'Translation error.' }, { status: 500 });
  }
}
