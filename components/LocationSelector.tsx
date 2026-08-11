'use client';

import React, { useState } from 'react';
import { MapPin, Navigation, Search, CloudSun, Thermometer, Droplets, Wind, CloudRain, AlertCircle, Loader2 } from 'lucide-react';
import { SupportedLanguage, LocationData, WeatherData } from '@/lib/types';
import translations from '@/data/translations.json';
import { fetchWeather, searchLocationByName, reverseGeocode } from '@/lib/weather/weatherClient';

interface LocationSelectorProps {
  currentLang: SupportedLanguage;
  location: LocationData | null;
  weather: WeatherData | null;
  onLocationAndWeatherUpdated: (loc: LocationData | null, weather: WeatherData | null) => void;
}

export default function LocationSelector({
  currentLang,
  location,
  weather,
  onLocationAndWeatherUpdated,
}: LocationSelectorProps) {
  const t = translations[currentLang] || translations.en;
  const [loadingLoc, setLoadingLoc] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleBrowserLocation = () => {
    setErrorMsg(null);
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser. Please enter location manually.');
      return;
    }

    setLoadingLoc(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        try {
          const locName = await reverseGeocode(lat, lng);
          const locData: LocationData = { latitude: lat, longitude: lng, locationName: locName };
          const weatherData = await fetchWeather(lat, lng);

          onLocationAndWeatherUpdated(locData, weatherData);
        } catch (e) {
          setErrorMsg('Could not fetch weather for your location.');
        } finally {
          setLoadingLoc(false);
        }
      },
      (err) => {
        setLoadingLoc(false);
        if (err.code === err.PERMISSION_DENIED) {
          setErrorMsg('Location permission denied. Please search your village or district manually below.');
        } else {
          setErrorMsg('Could not detect position. Please enter location manually.');
        }
      },
      { timeout: 10000 }
    );
  };

  const handleManualSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setErrorMsg(null);
    setSearching(true);
    try {
      const locData = await searchLocationByName(searchQuery.trim());
      if (locData) {
        const weatherData = await fetchWeather(locData.latitude, locData.longitude);
        onLocationAndWeatherUpdated(locData, weatherData);
        setSearchQuery('');
      } else {
        setErrorMsg(`Could not find place "${searchQuery}". Please try entering nearest district or town.`);
      }
    } catch (e) {
      setErrorMsg('Error searching location.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
      {/* Step 3 Header */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
          3
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
            {t.step3Title}
          </h2>
          <p className="text-xs text-slate-500">{t.step3Sub}</p>
        </div>
      </div>

      {/* Geolocation Button */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={handleBrowserLocation}
          disabled={loadingLoc}
          className="flex-1 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-semibold text-sm px-4 py-3 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
        >
          {loadingLoc ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {t.detectingLocation}
            </>
          ) : (
            <>
              <Navigation className="w-4 h-4" />
              {t.useLocationBtn}
            </>
          )}
        </button>

        {/* Manual search form */}
        <form onSubmit={handleManualSearch} className="flex-1 flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.manualLocationPlaceholder}
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none"
          />
          <button
            type="submit"
            disabled={searching || !searchQuery.trim()}
            className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2.5 rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            {t.searchLocationBtn}
          </button>
        </form>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 text-rose-700 bg-rose-50 border border-rose-200 text-xs p-3 rounded-xl">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Step 4: Weather Preview Card */}
      <div className="pt-2">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">
            4
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <CloudSun className="w-4 h-4 text-amber-500" />
              {t.step4Title}
            </h3>
            <p className="text-xs text-slate-500">
              {location?.locationName ? `Field: ${location.locationName}` : t.step4Sub}
            </p>
          </div>
        </div>

        {weather && location ? (
          <div className="bg-gradient-to-br from-slate-900 to-emerald-950 text-white rounded-xl p-4 shadow-inner space-y-3">
            <div className="flex items-center justify-between border-b border-emerald-800/60 pb-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-semibold text-emerald-200 truncate max-w-[220px]">
                  {location.locationName}
                </span>
              </div>
              <span className="text-[10px] bg-emerald-900/80 text-emerald-300 px-2 py-0.5 rounded border border-emerald-700">
                LIVE FORECAST
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center pt-1">
              <div className="bg-white/5 rounded-lg p-2 border border-white/10">
                <Thermometer className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                <div className="text-sm font-bold">{weather.currentTemp}°C</div>
                <div className="text-[10px] text-slate-300">Temp</div>
              </div>

              <div className="bg-white/5 rounded-lg p-2 border border-white/10">
                <Droplets className="w-4 h-4 text-blue-400 mx-auto mb-1" />
                <div className="text-sm font-bold">{weather.humidity}%</div>
                <div className="text-[10px] text-slate-300">Humidity</div>
              </div>

              <div className="bg-white/5 rounded-lg p-2 border border-white/10">
                <CloudRain className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                <div className="text-sm font-bold text-amber-300">{weather.rainProbability}%</div>
                <div className="text-[10px] text-slate-300">Rain Prob</div>
              </div>

              <div className="bg-white/5 rounded-lg p-2 border border-white/10">
                <Wind className="w-4 h-4 text-teal-300 mx-auto mb-1" />
                <div className="text-sm font-bold">{weather.windSpeedKmh} <span className="text-[9px]">km/h</span></div>
                <div className="text-[10px] text-slate-300">Wind</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <CloudSun className="w-4 h-4 text-slate-400" />
            <span>{t.weatherUnavailable}</span>
          </div>
        )}
      </div>
    </div>
  );
}
