import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';

// Coordinates for the REINA / Polillo region
const LOCATIONS = {
  Infanta: { name: 'Infanta (Bayan)', lat: 14.7452, lon: 121.6492 },
  Dinahican: { name: 'Dinahican', lat: 14.6937, lon: 121.7178 },
  Ungos: { name: 'Ungos Port', lat: 14.519, lon: 121.5352 },
  Umiray: { name: 'Umiray', lat: 15.199, lon: 121.4222 },
  KM90: { name: 'Kilometer 90', lat: 14.5441, lon: 121.4841 },
  Polillo: { lat: 14.71699, lon: 121.94889, name: 'Polillo' },
};

function getWmoDetails(code) {
  if (code === 0) return { icon: 'wi:day-sunny', color: 'text-amber-500', label: 'Clear sky' };
  if (code === 1 || code === 2) return { icon: 'wi:day-cloudy', color: 'text-amber-500', label: 'Partly cloudy' };
  if (code === 3) return { icon: 'wi:cloudy', color: 'text-slate-500', label: 'Overcast' };
  if (code === 45 || code === 48) return { icon: 'wi:fog', color: 'text-slate-400', label: 'Fog' };
  if (code >= 51 && code <= 57) return { icon: 'wi:sprinkle', color: 'text-sky-500', label: 'Drizzle' };
  if (code >= 61 && code <= 67) return { icon: 'wi:rain', color: 'text-blue-500', label: 'Rain' };
  if (code >= 80 && code <= 82) return { icon: 'wi:showers', color: 'text-blue-600', label: 'Rain showers' };
  if (code >= 95) return { icon: 'wi:thunderstorm', color: 'text-purple-600', label: 'Thunderstorm' };
  return { icon: 'wi:day-cloudy', color: 'text-amber-500', label: 'Cloudy' };
}

// Default renderIcon helper uses the imported <Icon /> component
const defaultRenderIcon = (iconName, className) => (
  <Icon icon={iconName} className={className} />
);

export function WeatherBar({
  renderIcon = defaultRenderIcon,
  initialLocation = 'Infanta',
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedLoc, setSelectedLoc] = useState(initialLocation);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loc = LOCATIONS[selectedLoc] || LOCATIONS.Polillo;

    async function fetchWeather() {
      try {
        setLoading(true);
        setError(false);
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,apparent_temperature,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FManila&forecast_days=8`;

        const res = await fetch(url);
        if (!res.ok) throw new Error('Weather fetch failed');
        const data = await res.json();

        if (isMounted) {
          setWeatherData(data);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(true);
          setLoading(false);
        }
      }
    }

    void fetchWeather();
    return () => {
      isMounted = false;
    };
  }, [selectedLoc]);

  // Loading skeleton state
  if (loading && !weatherData) {
    return (
      <div className="w-full border-b border-gray-200/80 bg-white/70 py-2.5 text-xs text-gray-400">
        <div className="container mx-auto px-4 sm:px-8 flex items-center gap-2 animate-pulse">
          <div className="w-4 h-4 bg-gray-200 rounded-full" />
          <div className="w-48 h-3.5 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (error || !weatherData) return null;

  // 1. Current & Today's values
  const currentTemp = Math.round(weatherData.current.temperature_2m);
  const currentWeather = getWmoDetails(weatherData.current.weather_code);
  const feelsLike = Math.round(weatherData.current.apparent_temperature);

  // 2. 7-Day Forecast (Days 1 to 7)
  const forecastDays = weatherData.daily.time.slice(1, 8).map((timeStr, idx) => {
    const dayIndex = idx + 1;
    const dateObj = new Date(timeStr + 'T00:00:00');
    const isTomorrow = idx === 0;

    return {
      day: isTomorrow ? 'Tomorrow' : dateObj.toLocaleDateString('en-US', { weekday: 'short' }),
      date: `${dateObj.getMonth() + 1}/${dateObj.getDate()}`,
      max: Math.round(weatherData.daily.temperature_2m_max[dayIndex]),
      min: Math.round(weatherData.daily.temperature_2m_min[dayIndex]),
      condition: getWmoDetails(weatherData.daily.weather_code[dayIndex]),
    };
  });

  return (
    <div className="w-full border-b border-gray-200/80 bg-white/60 backdrop-blur-sm text-gray-700 font-sans text-xs">
      <div className="container mx-auto px-4 sm:px-8">

        {/* Main Weather Trigger Line */}
        <div className="flex items-center justify-between py-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="group flex items-center gap-2 hover:text-fantas-700 transition-colors cursor-pointer select-none"
            aria-expanded={isExpanded}
            title={isExpanded ? 'Hide forecast' : 'Show 7-day forecast'}
          >
            {/* Toggle Arrow */}
            <span className="text-gray-400 group-hover:text-fantas-700 transition-colors">
              {renderIcon(
                isExpanded ? 'lucide:chevron-up' : 'lucide:chevron-down',
                'w-3.5 h-3.5'
              )}
            </span>

            {/* Current Condition Icon */}
            <span className={currentWeather.color}>
              {renderIcon(currentWeather.icon, 'w-5 h-5')}
            </span>

            {/* Summary Text (Dynamic Live Data) */}
            <span className="font-axis-chunky text-[11px] sm:text-xs text-gray-800">
              {currentTemp}°{' '}
              <span className="text-gray-600 font-axis-book pl-1">
                Feels like <span className="text-flamengo-800 font-axis-chunky">{feelsLike}°</span> today in
              </span>{' '}
              <strong className="text-fantas-800 font-axis-book underline underline-offset-2">
                {LOCATIONS[selectedLoc]?.name || selectedLoc}
              </strong>
            </span>
          </button>

          {/* Location Switcher & Info */}
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block text-[11px] text-gray-400">
              {isExpanded ? 'Click to collapse' : 'Click to see forecast'}
            </span>
            <div className="hidden md:flex items-center gap-1 pl-3 border-l border-gray-200 text-[10px] text-gray-500">
              {Object.keys(LOCATIONS).map((locKey) => (
                <button
                  key={locKey}
                  onClick={() => setSelectedLoc(locKey)}
                  className={`px-1.5 py-0.5 rounded transition-colors ${
                    selectedLoc === locKey
                      ? 'bg-fantas-700 text-white font-medium'
                      : 'hover:text-fantas-700 hover:bg-gray-100'
                  }`}
                >
                  {locKey}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Location Switcher — scrollable row below the weather statement */}
        <div className="md:hidden flex items-center gap-1.5 pb-1.5 overflow-x-auto scrollbar-none text-[10px] text-gray-500">
          <span className="shrink-0 pr-1 text-gray-400">
            Other locations:
          </span>
          {Object.keys(LOCATIONS).map((locKey) => (
            <button
              key={locKey}
              onClick={() => setSelectedLoc(locKey)}
              className={`shrink-0 px-1.5 py-0.5 rounded transition-colors ${
                selectedLoc === locKey
                  ? 'bg-fantas-700 text-white font-medium'
                  : 'hover:text-fantas-700 hover:bg-gray-100'
              }`}
            >
              {locKey}
            </button>
          ))}
        </div>

        {/* Expandable Multi-Day Forecast Ribbon */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            isExpanded ? 'max-h-40 opacity-100 py-3 border-t border-gray-100' : 'max-h-0 opacity-0 py-0'
          }`}
        >
          {/* Scroll with generous gaps on mobile; evenly spread across full width on md+ */}
          <div className="flex items-center gap-5 md:gap-0 overflow-x-auto md:overflow-visible pb-2 md:pb-1 scrollbar-none justify-start">
            {forecastDays.map((item) => (
              <div
                key={item.date}
                className="flex items-center gap-2 shrink-0 md:shrink pr-3 md:pr-0 md:px-3 lg:px-4 first:md:pl-0 border-r border-gray-100 last:border-none md:last:pr-0"
              >
                <div className="text-[11px] leading-tight text-gray-500 pr-2">
                  <p className="font-axis-semibold text-gray-800">{item.day}</p>
                  <p className="text-[10px] text-gray-500">{item.date}</p>
                </div>

                <span className={item.condition.color}>
                  {renderIcon(item.condition.icon, 'w-5 h-5')}
                </span>

                <div className="text-xs text-gray-800 flex items-center gap-1.5">
                  <span className="text-flamengo-700 font-axis-number-focus text-[12px]">{item.max}°</span>
                  <span className="text-blue-900 font-axis-number-focus text-[12px]">{item.min}°</span>
                </div>
              </div>
            ))}
          </div>

          {/* Attribution Footer */}
          <p className="text-[10px] text-gray-400 mt-2 text-center lg:text-left">
            Weather information provided by{' '}
            <span className="text-gray-600 font-medium">PAGASA / Open-Meteo</span>
          </p>
        </div>

      </div>
    </div>
  );
}
