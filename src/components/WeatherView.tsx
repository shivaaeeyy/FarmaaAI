import React, { useState } from 'react';
import {
  Calendar,
  Cloud,
  CloudSun,
  Compass,
  Droplets,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Volume2,
  Wind,
} from 'lucide-react';
import { useFarmaa } from '../context/FarmaaContext';

export const WeatherView: React.FC = () => {
  const { weatherData, refreshWeather, weatherLoading, farmProfile, speakText, t } = useFarmaa();
  const [cityQuery, setCityQuery] = useState<string>('');
  const [gpsError, setGpsError] = useState<string>('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityQuery.trim()) return;
    setGpsError('');
    refreshWeather({ query: cityQuery.trim() });
  };

  const handleUseGps = () => {
    setGpsError('');
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        refreshWeather({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          location: 'Current GPS Location',
        });
      },
      () => {
        setGpsError('Unable to read GPS location. Search by district or town name instead.');
      }
    );
  };

  const speakWeather = () => {
    if (!weatherData) return;
    speakText(
      `Weather for ${weatherData.locationName}. Temperature ${weatherData.currentTemp} degrees, feels like ${weatherData.feelsLikeC ?? weatherData.currentTemp} degrees. Humidity ${weatherData.humidity} percent, wind ${weatherData.windSpeedKmH} kilometers per hour. ${weatherData.sprayingAdvisory.reason}`
    );
  };

  if (!weatherData) {
    return (
      <div className="p-8 rounded-2xl bg-white border border-[#DDE5DA] text-center text-sm text-[#5A6B5E]">
        Loading live meteorological data...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Location Controls */}
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
              <CloudSun className="w-4 h-4" />
              <span>Agricultural Weather Intelligence & Microclimate Advisories</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#142017] mt-1">
              {weatherData.locationName}
            </h1>
            <p className="text-xs text-[#5A6B5E] mt-1">
              Source: <strong>{weatherData.source}</strong> · Updated:{' '}
              <span className="font-mono">
                {weatherData.lastUpdated
                  ? new Date(weatherData.lastUpdated).toLocaleTimeString()
                  : 'Recently'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <form onSubmit={handleSearch} className="flex items-center gap-1.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#5A6B5E] absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Enter town or district (e.g. Pune, Ludhiana)"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  className="bg-[#FAFBF9] border border-[#DDE5DA] rounded-xl pl-8 pr-3 py-2 text-xs text-[#142017] w-56"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer"
              >
                Check
              </button>
            </form>

            <button
              onClick={handleUseGps}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] hover:bg-[#EDF3EC] text-xs font-semibold text-[#142017] cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Use GPS</span>
            </button>

            <button
              onClick={() =>
                refreshWeather({
                  lat: farmProfile.latitude,
                  lon: farmProfile.longitude,
                  location: `${farmProfile.district}, ${farmProfile.state}`,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] hover:bg-[#EDF3EC] text-xs font-semibold text-[#142017] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
              <span>Farm Location</span>
            </button>

            <button
              onClick={speakWeather}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DDE5DA] bg-white hover:bg-[#EDF3EC] text-xs font-semibold text-[#14532D] cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{t.listenAloud}</span>
            </button>
          </div>
        </div>

        {gpsError && <div className="text-xs text-amber-700">{gpsError}</div>}
      </div>

      {/* Weather Alerts */}
      {weatherData.alerts.map((alt) => (
        <div
          key={alt.id}
          className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
            alt.severity === 'Alert'
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">
                {alt.severity}: {alt.title}
              </div>
              <p className="mt-0.5">{alt.message}</p>
            </div>
          </div>
          <div className="font-semibold bg-white/70 px-3 py-1.5 rounded-lg border border-black/10">
            Action: {alt.recommendedAction}
          </div>
        </div>
      ))}

      {/* Current Conditions + Spray/Irrigation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
          <div className="flex items-center justify-between border-b border-[#E4EBE1] pb-3">
            <div>
              <div className="text-xs text-[#5A6B5E] font-semibold">Current Conditions</div>
              <div className="font-display text-4xl font-extrabold text-[#142017] tabular-nums mt-1">
                {weatherData.currentTemp}°C
              </div>
              <div className="text-xs text-[#15803D] font-semibold mt-0.5">
                {weatherData.condition} · Feels like {weatherData.feelsLikeC ?? weatherData.currentTemp}°C
              </div>
            </div>
            <CloudSun className="w-12 h-12 text-[#B45309]" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
              <div className="flex items-center gap-1 text-[#5A6B5E] text-[11px]">
                <Droplets className="w-3.5 h-3.5 text-sky-600" />
                <span>Humidity</span>
              </div>
              <div className="font-bold text-[#142017] mt-1 tabular-nums">{weatherData.humidity}%</div>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
              <div className="flex items-center gap-1 text-[#5A6B5E] text-[11px]">
                <Wind className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Wind</span>
              </div>
              <div className="font-bold text-[#142017] mt-1 tabular-nums">
                {weatherData.windSpeedKmH} km/h
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
              <div className="flex items-center gap-1 text-[#5A6B5E] text-[11px]">
                <Compass className="w-3.5 h-3.5 text-[#5A6B5E]" />
                <span>Direction</span>
              </div>
              <div className="font-bold text-[#142017] mt-1 tabular-nums">
                {weatherData.windDirectionDeg ?? 180}°
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
              <div className="flex items-center gap-1 text-[#5A6B5E] text-[11px]">
                <Cloud className="w-3.5 h-3.5 text-slate-500" />
                <span>Cloud Cover</span>
              </div>
              <div className="font-bold text-[#142017] mt-1 tabular-nums">
                {weatherData.cloudCoverPct ?? 25}%
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
              <div className="flex items-center gap-1 text-[#5A6B5E] text-[11px]">
                <Thermometer className="w-3.5 h-3.5 text-[#B45309]" />
                <span>Soil Temp</span>
              </div>
              <div className="font-bold text-[#142017] mt-1 tabular-nums">
                {weatherData.soilTempC}°C
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
              <div className="flex items-center gap-1 text-[#5A6B5E] text-[11px]">
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>UV / Rain</span>
              </div>
              <div className="font-bold text-[#142017] mt-1 tabular-nums">
                UV {weatherData.uvIndex} · {weatherData.rainProbabilityPct}%
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-[#445648] pt-2 border-t border-[#E4EBE1]">
            <span className="inline-flex items-center gap-1.5">
              <Sunrise className="w-4 h-4 text-[#B45309]" />
              Sunrise {weatherData.sunrise || '06:05'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sunset className="w-4 h-4 text-[#B45309]" />
              Sunset {weatherData.sunset || '18:40'}
            </span>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#E4EBE1]">
            <div className="text-[11px] font-bold text-[#5A6B5E] uppercase">Hourly Outlook</div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 text-center text-xs">
              {weatherData.hourlyForecast.slice(0, 6).map((h, i) => (
                <div key={i} className="p-2 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                  <div className="text-[10px] text-[#5A6B5E] font-mono">{h.time}</div>
                  <div className="font-bold text-[#142017] tabular-nums mt-0.5">{h.temp}°</div>
                  <div className="text-[10px] text-sky-700 tabular-nums">{h.rainProb}%</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-3">
            <h3 className="font-display font-bold text-base text-[#142017] flex items-center gap-2 border-b border-[#E4EBE1] pb-2.5">
              <Sparkles className="w-4 h-4 text-[#15803D]" />
              <span>Spraying & Irrigation Advisories</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div
                className={`p-3.5 rounded-xl border space-y-1.5 ${
                  weatherData.sprayingAdvisory.isOptimalToSpray
                    ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                    : 'bg-amber-50 border-amber-200'
                }`}
              >
                <div className="font-bold flex justify-between">
                  <span>Pesticide / Foliar Spraying</span>
                  <span
                    className={
                      weatherData.sprayingAdvisory.isOptimalToSpray
                        ? 'text-[#15803D]'
                        : 'text-[#B45309]'
                    }
                  >
                    {weatherData.sprayingAdvisory.isOptimalToSpray ? 'Favorable' : 'Avoid Now'}
                  </span>
                </div>
                <p className="text-[#2C3E30]">{weatherData.sprayingAdvisory.reason}</p>
                <div className="text-[11px] font-semibold text-[#14532D] pt-1">
                  Window: {weatherData.sprayingAdvisory.nextOptimalWindow}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] space-y-1.5">
                <div className="font-bold text-[#142017] flex justify-between">
                  <span>Irrigation Guidance</span>
                  <span className="text-sky-700 tabular-nums">
                    Soil {weatherData.soilMoisturePct}%
                  </span>
                </div>
                <p className="text-[#2C3E30]">{weatherData.irrigationAdvisory.status}</p>
                <div className="text-[11px] font-semibold text-[#14532D] pt-1">
                  Next: {weatherData.irrigationAdvisory.nextIrrigationTime}
                </div>
              </div>
            </div>
          </div>

          {/* Crop-Weather Disease Risk */}
          <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-3">
            <h3 className="font-display font-bold text-base text-[#142017] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#B45309]" />
              <span>Crop Weather Risk Advisories</span>
            </h3>
            <div className="space-y-2.5 text-xs">
              {weatherData.diseaseRiskIndices.map((risk, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] space-y-1"
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-[#142017]">
                      {risk.cropName} · {risk.diseaseName}
                    </span>
                    <span
                      className={`tabular-nums ${
                        risk.riskLevel === 'Critical' || risk.riskLevel === 'High'
                          ? 'text-red-700'
                          : 'text-[#15803D]'
                      }`}
                    >
                      {risk.riskLevel} ({risk.riskScore}%)
                    </span>
                  </div>
                  <p className="text-[#445648]">{risk.preventionAdvice}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Forecast Table */}
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-3">
        <h3 className="font-display font-bold text-base text-[#142017] flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#15803D]" />
          <span>7-Day Agricultural Forecast</span>
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E4EBE1] text-[#5A6B5E] text-[11px] uppercase">
                <th className="py-2.5 px-3">Day</th>
                <th className="py-2.5 px-3">Condition</th>
                <th className="py-2.5 px-3 text-right">Max / Min</th>
                <th className="py-2.5 px-3 text-right">Rain Chance</th>
                <th className="py-2.5 px-3">Fungal Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4EBE1]">
              {weatherData.sevenDayForecast.map((f, i) => (
                <tr key={i} className="hover:bg-[#FAFBF9]">
                  <td className="py-2.5 px-3 font-bold text-[#142017]">{f.day}</td>
                  <td className="py-2.5 px-3 text-[#445648]">{f.condition}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#142017]">
                    {f.highTemp}°C / {f.lowTemp}°C
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-sky-700 font-semibold">
                    {f.rainProb}%
                  </td>
                  <td className="py-2.5 px-3 font-semibold">
                    <span
                      className={
                        f.diseaseRisk === 'Severe' || f.diseaseRisk === 'High'
                          ? 'text-red-700'
                          : f.diseaseRisk === 'Moderate'
                          ? 'text-[#B45309]'
                          : 'text-[#15803D]'
                      }
                    >
                      {f.diseaseRisk}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
