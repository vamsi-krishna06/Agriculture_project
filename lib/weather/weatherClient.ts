import { WeatherData, LocationData } from '../types';

export async function fetchWeather(lat: number, lng: number): Promise<WeatherData> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,precipitation,rain,wind_speed_10m&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,wind_speed_10m&forecast_days=3&timezone=auto`;
    
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`Weather API responded with status ${res.status}`);
    }
    const data = await res.json();

    const currentTemp = Math.round(data.current?.temperature_2m ?? 28);
    const humidity = Math.round(data.current?.relative_humidity_2m ?? 65);
    const windSpeedKmh = Math.round(data.current?.wind_speed_10m ?? 10);
    
    // Calculate rain probability for next 24 hours
    const hourlyProbabilities: number[] = data.hourly?.precipitation_probability?.slice(0, 24) || [];
    const maxRainProb24h = hourlyProbabilities.length > 0 ? Math.max(...hourlyProbabilities) : 20;

    // Calculate total rain in next 24 hours
    const hourlyPrecip: number[] = data.hourly?.precipitation?.slice(0, 24) || [];
    const totalRain24h = hourlyPrecip.reduce((acc, val) => acc + val, 0);

    const hourlyForecast = (data.hourly?.time || []).slice(0, 24).map((timeStr: string, index: number) => ({
      time: timeStr,
      temp: Math.round(data.hourly?.temperature_2m?.[index] ?? currentTemp),
      rainProb: data.hourly?.precipitation_probability?.[index] ?? 0,
      precipitation: data.hourly?.precipitation?.[index] ?? 0,
      windSpeed: Math.round(data.hourly?.wind_speed_10m?.[index] ?? windSpeedKmh),
    }));

    return {
      currentTemp,
      humidity,
      rainProbability: maxRainProb24h,
      windSpeedKmh,
      precipitationNext24h: Math.round(totalRain24h * 10) / 10,
      hourlyForecast,
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Failed to fetch weather from Open-Meteo:', error);
    // Fallback sensible weather estimation if network fails
    return {
      currentTemp: 28,
      humidity: 70,
      rainProbability: 25,
      windSpeedKmh: 12,
      precipitationNext24h: 0,
      hourlyForecast: [],
      fetchedAt: new Date().toISOString(),
    };
  }
}

export async function searchLocationByName(query: string): Promise<LocationData | null> {
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      return {
        latitude: result.latitude,
        longitude: result.longitude,
        locationName: `${result.name}${result.admin1 ? ', ' + result.admin1 : ''}${result.country ? ', ' + result.country : ''}`,
      };
    }
    return null;
  } catch (e) {
    console.error('Location search failed:', e);
    return null;
  }
}

export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AgriMitraAI-Web/1.0' },
    });
    if (!res.ok) return `${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E`;
    const data = await res.json();
    const name = data.address?.village || data.address?.town || data.address?.city || data.address?.county || data.address?.state;
    if (name) {
      return `${name}${data.address?.state ? ', ' + data.address.state : ''}`;
    }
    return `${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E`;
  } catch (e) {
    return `${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E`;
  }
}
