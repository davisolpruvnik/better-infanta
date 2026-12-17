import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { useWeather } from '@/hooks/useWeather';
import { AnimateNumber } from '@/components/weather/AnimateNumber';
import { CityGrid } from '@/components/weather/CityGrid';
import { WeatherChart } from '@/components/weather/WeatherChart';
import {
  DEFAULT_WEATHER_LOCATION,
  QUEZON_LOCATIONS,
  REINA_LOCATIONS
} from '@/data/weather-locations';
import { RollText } from '@/components/ui/RollText';


/** All selectable locations: REINA + islands + Quezon towns (deduped). */
const ALL_LOCATIONS = Object.values(
  Object.fromEntries([...REINA_LOCATIONS, ...QUEZON_LOCATIONS].map(l => [l.key, l]))
);

export default function WeatherFull() {
  const [params, setParams] = useSearchParams();
  const [locKey, setLocKey] = useState(params.get('loc') || DEFAULT_WEATHER_LOCATION);

  const selectLocation = (key: string) => {
    setLocKey(key);
    setParams({ loc: key }, { replace: true });
  };

  const current =
    ALL_LOCATIONS.find(l => l.key === locKey) ?? ALL_LOCATIONS[0];
  const { data } = useWeather(current);

  return (
    <main className="container mx-auto px-4 sm:px-8 py-8 flex flex-col gap-5">
      {/* Header with inline location switcher */}
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-gray-200 pb-4">
        <div>
          <h1 className="font-axis-wide-header uppercase tracking-wide text-2xl sm:text-3xl text-fantas-900 leading-none">
            Weather
          </h1>
          <p className="text-sm text-gray-600 font-axis-book mt-1.5">
            Forecasts for REINA, the Polillo islands, and beyond.
          </p>
        </div>
      </header>

      {/* Current conditions — newspaper layout: info left, chart right */}
      <section className="border border-gray-200 p-4 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 items-stretch">

          {/* LEFT: masthead-style general info */}
          <div className="flex flex-col">
            <span className="self-center px-2 py-0.5 text-md uppercase text-white font-axis-navbar-focus tracking-wide bg-fantas-800">
              <RollText value={current.name} />
            </span>

            <h2 className="mt-4 text-center font-axis-wide-header uppercase tracking-wide text-lg sm:text-xl text-fantas-900 leading-snug">
              <RollText value={data?.condition.label ?? 'Loading…'} />
            </h2>

            <div className="flex flex-col items-center tracking-wide">
              <p className="font-axis-titular-focus text-6xl sm:text-7xl text-fantas-900 leading-none mt-1">
                <AnimateNumber value={data?.temp ?? null} suffix="°" />
              </p>
              <p className="text-center text-xs uppercase font-axis-navbar-focus text-gray-600 mt-2">
                Feels like{'   '}
                <span className="font-axis-titular-focus text-flamengo-800">
                  <AnimateNumber value={data?.feelsLike ?? null} suffix="°" />
                </span>
              </p>
            </div>

            <p className="text-center text-sm text-gray-700 my-4 font-axis-navbar-focus tracking-wide">
              {data ? (
                <>
                  min <span className="font-axis-titular-focus text-accent-700"><AnimateNumber value={data?.minTemp ?? null} suffix="°" /></span>
                  <span className="mx-2 text-gray-300">|</span>
                  max <span className="font-axis-titular-focus text-flamengo-700"><AnimateNumber value={data?.maxTemp ?? null} suffix="°" /></span>
                </>
              ) : (
                '—'
              )}
            </p>

            <div className="border-t border-gray-900/15 mt-5 pt-4 lg:mt-auto">
              <dl className="grid grid-cols-4 gap-x-2 gap-y-4">
                {[
                  { label: 'Rain', icon: 'carbon:rain', value: data?.rainChance ?? null, suffix: '%' },
                  { label: 'Wind', icon: 'coolicons:wind-sharp', value: data?.windSpeed ?? null, suffix: ' kph' },
                  { label: 'Gusts', icon: 'carbon:wind-gusts', value: data?.windGusts ?? null, suffix: ' kph' },
                  { label: 'Humidity', icon: 'hugeicons:droplets', value: data?.humidity ?? null, suffix: '%' },
                  { label: 'Visibility', icon: 'heroicons:eye-solid', value: data?.visibility ?? null, suffix: ' km' },
                  { label: 'UV Index', icon: 'heroicons:sun-16-solid', value: data?.uvIndex ?? null, suffix: '' },
                ].map(item => (
                  <div key={item.label} className="flex flex-col items-center gap-0.5 text-center">
                    <dt className="text-[9px] uppercase tracking-wider text-gray-500 font-axis-navbar-focus">
                      {item.label}
                    </dt>
                    <dd className="flex items-center gap-1">
                      <Icon icon={item.icon} className="h-3.5 w-3.5 text-fantas-700 shrink-0" />
                      <span className="font-axis-titular-focus text-sm tracking-wide text-gray-800">
                        <AnimateNumber value={item.value} suffix={item.suffix} />
                      </span>
                    </dd>
                  </div>
                ))}
                <div className="flex flex-col items-center gap-0.5 text-center">
                  <dt className="text-[9px] uppercase tracking-wider text-gray-500 font-axis-navbar-focus">Sun</dt>
                  <dd className="flex items-center gap-2.5 font-axis-titular-focus text-sm text-gray-800">
                    <span className="flex items-center gap-0.5">
                      <Icon icon="griddy-icons:sunrise-filled" className="h-3.5 w-3.5 text-flamengo-700 shrink-0" />
                      {data?.sunrise ?? '--:--'}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <Icon icon="griddy-icons:sunset-filled" className="h-3.5 w-3.5 text-accent-700 shrink-0" />
                      {data?.sunset ?? '--:--'}
                    </span>
                  </dd>
                </div>
                <div className="flex flex-col items-center gap-0.5 text-center">
                  <dt className="text-[9px] uppercase tracking-wider text-gray-500 font-axis-navbar-focus">Direction</dt>
                  <dd className="flex items-center gap-1">
                    <Icon
                      icon="griddy-icons:navigation-filled"
                      className="h-3.5 w-3.5 text-fantas-700 shrink-0"
                      style={{ transform: `rotate(${data?.windDirection ?? 0}deg)` }}
                    />
                    <span className="font-axis-titular-focus text-sm tracking-wide text-gray-800">
                      {['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'][Math.round((data?.windDirection ?? 0) / 22.5) % 16] ?? '—'}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* RIGHT: interactive chart */}
          <WeatherChart location={current} />
        </div>
      </section>

      {/* City squares — click to move the dashboard above to that location */}
      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm uppercase tracking-wider font-axis-navbar-focus text-gray-500">
            Browse by area
          </h2>
          <span className="text-[10px] text-gray-400">Tap a town to open its dashboard</span>
        </div>
        <CityGrid activeKey={current.key} onSelect={selectLocation} />
        <p className="text-[10px] text-gray-400">
          Data: Open-Meteo. Reference: PAGASA / panahon.gov.ph
        </p>
      </section>
    </main>
  );
}
