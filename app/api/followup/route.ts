import { NextRequest, NextResponse } from 'next/server';
import { handleFollowUpQuestion } from '@/lib/ai/followupHandler';
import { FollowUpRequest } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body: FollowUpRequest = await req.json();

    if (!body.question || !body.previousDiagnosis) {
      return NextResponse.json({ error: 'Question and previous diagnosis are required.' }, { status: 400 });
    }

    const response = await handleFollowUpQuestion(body);
    return NextResponse.json({ success: true, ...response });
  } catch (error: any) {
    console.error('API /api/followup error:', error);
    return NextResponse.json({ error: error.message || 'Error processing follow-up question.' }, { status: 500 });
  }
}
