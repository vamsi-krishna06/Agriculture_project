import { NextRequest, NextResponse } from 'next/server';
import { fetchWeather } from '@/lib/weather/weatherClient';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const latStr = searchParams.get('lat');
  const lngStr = searchParams.get('lng');

  if (!latStr || !lngStr) {
    return NextResponse.json({ error: 'Latitude and longitude parameters are required.' }, { status: 400 });
  }

  const lat = parseFloat(latStr);
  const lng = parseFloat(lngStr);

  if (isNaN(lat) || isNaN(lng)) {
    return NextResponse.json({ error: 'Invalid coordinates.' }, { status: 400 });
  }

  try {
    const weather = await fetchWeather(lat, lng);
    return NextResponse.json({ success: true, weather });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Failed to fetch weather.' }, { status: 500 });
  }
}
