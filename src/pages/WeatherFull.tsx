import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { useWeather } from '@/hooks/useWeather';
import {
  DEFAULT_WEATHER_LOCATION,
  PH_CITIES,
  QUEZON_LOCATIONS,
  REINA_LOCATIONS,
  type WeatherLocation,
} from '@/data/weather-locations';

const TABS = [
  { id: 'reina', label: 'REINA & Islands' },
  { id: 'quezon', label: 'Quezon' },
  { id: 'ph', label: 'Nationwide' },
] as const;

type TabId = (typeof TABS)[number]['id'];

const CACHE_TTL = 10 * 60 * 1000;
const cache = new Map<string, { at: number; data: { key: string; temp: number | null }[] }>();

/** Fetch current temps for many locations in one batched Open-Meteo call. */
function useCompare(locations: WeatherLocation[], enabled: boolean) {
  const [rows, setRows] = useState<{ key: string; temp: number | null }[]>([]);
  const [loading, setLoading] = useState(false);

  const cacheKey = useMemo(() => locations.map(l => l.key).join(','), [locations]);

  useEffect(() => {
    if (!enabled) return;
    const hit = cache.get(cacheKey);
    if (hit && Date.now() - hit.at < CACHE_TTL) {
      setRows(hit.data);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const lat = locations.map(l => l.lat).join(',');
    const lon = locations.map(l => l.lon).join(',');
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m&timezone=Asia%2FManila`
    )
      .then(r => r.json())
      .then(json => {
        const list = Array.isArray(json) ? json : [json];
        const data = locations.map((l, i) => ({
          key: l.name,
          temp: list[i]?.current?.temperature_2m ?? null,
        }));
        cache.set(cacheKey, { at: Date.now(), data });
        if (!cancelled) setRows(data);
      })
      .catch(() => !cancelled && setRows([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [cacheKey, enabled, locations]);

  return { rows, loading };
}

function CompareTable({
  locations,
  enabled,
}: {
  locations: WeatherLocation[];
  enabled: boolean;
}) {
  const { rows, loading } = useCompare(locations, enabled);
  const sorted = [...rows].sort((a, b) => (b.temp ?? -99) - (a.temp ?? -99));

  if (loading && !rows.length) {
    return <p className="text-sm text-gray-500 py-6">Loading comparison…</p>;
  }
  if (!rows.length) {
    return <p className="text-sm text-gray-500 py-6">Comparison unavailable right now.</p>;
  }

  return (
    <ul className="divide-y divide-gray-100 border-t border-gray-100">
      {sorted.map(row => (
        <li key={row.key} className="flex items-center justify-between py-2 text-sm">
          <span className="text-gray-800 font-axis-book">{row.key}</span>
          <span className="font-axis-number-focus text-fantas-800">
            {row.temp === null ? '—' : `${Math.round(row.temp)}°`}
          </span>
        </li>
      ))}
    </ul>
  );
}


type SeriesId = 'temp' | 'heat' | 'rain' | 'rainChance';

// Two exclusive groups: you cannot mix temperature-type and rainfall-type series.
const SERIES: { id: SeriesId; label: string; color: string; group: 'temp' | 'rain' }[] = [
  { id: 'temp', label: 'Temperature', color: '#0f766e', group: 'temp' },
  { id: 'heat', label: 'Heat index', color: '#f59e0b', group: 'temp' },
  { id: 'rain', label: 'Rainfall (mm)', color: '#2563eb', group: 'rain' },
  { id: 'rainChance', label: 'Rain chance (%)', color: '#60a5fa', group: 'rain' },
];

interface HourlySeries {
  time: string;
  temp: number | null;
  heat: number | null;
  rain: number | null;
  rainChance: number | null;
}

function useHourlySeries(location: { lat: number; lon: number }) {
  const [series, setSeries] = useState<HourlySeries[]>([]);
  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({
      latitude: String(location.lat),
      longitude: String(location.lon),
      hourly: 'temperature_2m,apparent_temperature,precipitation,precipitation_probability',
      timezone: 'Asia/Manila',
      forecast_days: '2',
    });
    fetch(`https://api.open-meteo.com/v1/forecast?${params}`)
      .then(r => r.json())
      .then(json => {
        const h = json?.hourly;
        if (!h || cancelled) return;
        const start = Math.max(0, new Date().getHours() - 1);
        setSeries(
          h.time.slice(start, start + 24).map((t: string, i: number) => {
            const k = start + i;
            return {
              time: t.slice(11, 16),
              temp: h.temperature_2m?.[k] ?? null,
              heat: h.apparent_temperature?.[k] ?? null,
              rain: h.precipitation?.[k] ?? null,
              rainChance: h.precipitation_probability?.[k] ?? null,
            };
          })
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [location.lat, location.lon]);
  return series;
}

function WeatherChart({ location }: { location: { lat: number; lon: number } }) {
  const series = useHourlySeries(location);
  const [active, setActive] = useState<SeriesId[]>(['temp', 'heat']);
  const W = 560;
  const H = 190;
  const padX = 30;
  const padY = 12;

  // Switching groups replaces the selection if the groups would be mixed.
  const toggle = (id: SeriesId) =>
    setActive(prev => {
      const target = SERIES.find(s => s.id === id)!;
      const currentGroup = SERIES.find(s => s.id === prev[0])!.group;
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter(x => x !== id) : prev;
      }
      if (target.group !== currentGroup) return [id]; // switch groups entirely
      return [...prev, id];
    });

  if (!series.length) {
    return <div className="h-[220px] animate-pulse bg-gray-100" />;
  }

  const values = series.flatMap(p => active.map(id => (p[id] as number | null) ?? 0));
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const span = max === min ? 1 : max - min;
  const isRain = SERIES.find(s => s.id === active[0])!.group === 'rain';

  const x = (i: number) => padX + (i / (series.length - 1)) * (W - padX * 2);
  const y = (v: number) => H - padY - ((v - min) / span) * (H - padY * 2 - 8);

  const pathFor = (id: SeriesId) => {
    const pts = series
      .map((p, i) => {
        const v = p[id] as number | null;
        return v === null ? null : `${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      })
      .filter(Boolean) as string[];
    return pts.length ? `M ${pts.join(' L ')}` : '';
  };

  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-1.5">
        {SERIES.map(s => {
          const on = active.includes(s.id);
          return (
            <button
              key={s.id}
              onClick={() => toggle(s.id)}
              aria-pressed={on}
              className={`flex items-center gap-1.5 text-[11px] px-2 py-1 border transition-colors ${
                on ? 'border-transparent text-white' : 'border-gray-200 text-gray-500 hover:text-gray-800'
              }`}
              style={on ? { backgroundColor: s.color } : undefined}
            >
              <span
                className="size-2 rounded-full shrink-0"
                style={{ backgroundColor: on ? '#fff' : s.color }}
              />
              {s.label}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2">
        {/* Y axis labels */}
        <div className="flex flex-col justify-between text-[9px] text-gray-400 text-right w-8 shrink-0 py-1">
          {[...ticks].reverse().map(f => (
            <span key={f}>{Math.round(min + span * f)}</span>
          ))}
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto"
          role="img"
          aria-label={`Next 24 hours: ${active.map(id => SERIES.find(s => s.id === id)!.label).join(', ')}`}
        >
          {ticks.map(f => (
            <line
              key={f}
              x1={padX}
              x2={W - padX}
              y1={padY + f * (H - padY * 2 - 8)}
              y2={padY + f * (H - padY * 2 - 8)}
              stroke="#f1f5f9"
              strokeWidth="1"
            />
          ))}
          {active.map(id => {
            const s = SERIES.find(x => x.id === id)!;
            return (
              <path
                key={id}
                d={pathFor(id)}
                fill="none"
                stroke={s.color}
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            );
          })}
          {series.map((p, i) =>
            i % 4 === 0 ? (
              <text
                key={p.time + i}
                x={x(i)}
                y={H - 1}
                fontSize="9"
                textAnchor="middle"
                fill="#94a3b8"
              >
                {p.time}
              </text>
            ) : null
          )}
        </svg>
      </div>

      <p className="text-[10px] text-gray-400 uppercase tracking-wider font-axis-navbar-focus">
        Next 24 hours · {isRain ? 'rainfall group (mm / %)' : 'temperature group (°C)'}
      </p>
    </div>
  );
}

export default function WeatherFull() {
  const [params, setParams] = useSearchParams();
  const tab = (params.get('view') as TabId) || 'reina';
  const [locKey, setLocKey] = useState(DEFAULT_WEATHER_LOCATION);

  const current = REINA_LOCATIONS.find(l => l.key === locKey) ?? REINA_LOCATIONS[0];
  const { data } = useWeather(current);

  const setTab = (id: TabId) => setParams({ view: id }, { replace: true });

  return (
    <main className="container mx-auto px-4 sm:px-8 py-8 flex flex-col gap-6">
      <header>
        <h1 className="font-axis-wide-header uppercase tracking-wide text-2xl sm:text-3xl text-fantas-900">
          Weather
        </h1>
        <p className="text-sm text-gray-600 font-axis-book mt-1">
          Forecasts for REINA, the Polillo islands, and beyond.
        </p>
      </header>

      {/* Location switcher (REINA + islands) */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {REINA_LOCATIONS.map(l => (
          <button
            key={l.key}
            onClick={() => setLocKey(l.key)}
            className={`text-xs px-2 py-1 rounded transition-colors ${
              l.key === locKey
                ? 'bg-fantas-700 text-white font-medium'
                : 'bg-gray-100 text-gray-600 hover:bg-fantas-50 hover:text-fantas-800'
            }`}
          >
            {l.key}
          </button>
        ))}
      </div>

      {/* Current conditions — newspaper layout: info left, chart right */}
      <section className="border border-gray-200 p-4 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 items-start">

          {/* LEFT: masthead-style general info */}
          <div className="flex flex-col">
            <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-axis-navbar-focus">
              Now · {current.name}
            </p>

            <h2 className="mt-2 text-center font-axis-wide-header uppercase tracking-wide text-lg sm:text-xl text-fantas-900 leading-snug">
              {data?.condition.label ?? 'Loading…'}
            </h2>

            <div className="flex flex-row">
              <p className="text-center font-axis-titular-focus text-6xl sm:text-7xl text-fantas-900 leading-none">
              {data ? `${Math.round(data.temp)}°` : '—'}
              </p>
              <p className="text-center text-xs text-gray-500 mt-2">
                Feels like{' '}
                <span className="font-axis-titular-focus text-flamengo-800">
                  {data ? `${Math.round(data.feelsLike)}°` : '—'}
                </span>
              </p>
            </div>
            

            <p className="text-center text-sm text-gray-700 mt-3 font-axis-book">
              {data ? (
                <>
                  Min <span className="font-axis-sng-indlab-value">{Math.round(data.minTemp)}°</span>
                  <span className="mx-2 text-gray-300">|</span>
                  Max <span className="font-axis-sng-indlab-value">{Math.round(data.maxTemp)}°</span>
                </>
              ) : (
                '—'
              )}
            </p>

            <div className="border-t border-gray-900/15 mt-4 pt-3">
              <dl className="grid grid-cols-4 gap-2">
                {[
                  { label: 'Rain', icon: 'lucide:cloud-rain', value: data ? `${data.rainChance}%` : '—' },
                  { label: 'Wind', icon: 'lucide:wind', value: data ? `${data.windSpeed}` : '—' },
                  { label: 'Gusts', icon: 'lucide:wind', value: data ? `${data.windGusts}` : '—' },
                  { label: 'Humidity', icon: 'lucide:droplets', value: data ? `${data.humidity}%` : '—' },
                ].map(item => (
                  <div key={item.label} className="flex flex-col items-center gap-1 text-center">
                    <dt className="text-[9px] uppercase tracking-wider text-gray-500 font-axis-navbar-focus">
                      {item.label}
                    </dt>
                    <dd className="flex items-center gap-1">
                      <Icon icon={item.icon} className="h-3.5 w-3.5 text-fantas-700 shrink-0" />
                      <span className="font-axis-sng-indlab-value text-xs text-gray-800">{item.value}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* RIGHT: interactive chart */}
          <WeatherChart location={current} />
        </div>
      </section>

      {/* Comparison tabs */}
      <nav className="flex gap-2 border-b border-gray-200" aria-label="Comparison views">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`text-xs sm:text-sm px-3 py-2 font-axis-navbar-focus uppercase tracking-wider border-b-2 -mb-px transition-colors ${
              tab === t.id
                ? 'border-fantas-700 text-fantas-900'
                : 'border-transparent text-gray-500 hover:text-fantas-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <section>
        {tab === 'reina' && <CompareTable locations={REINA_LOCATIONS} enabled={tab === 'reina'} />}
        {tab === 'quezon' && <CompareTable locations={QUEZON_LOCATIONS} enabled={tab === 'quezon'} />}
        {tab === 'ph' && <CompareTable locations={PH_CITIES} enabled={tab === 'ph'} />}
        <p className="text-[10px] text-gray-400 mt-3">
          Data: Open-Meteo. Reference: PAGASA / panahon.gov.ph
        </p>
      </section>
    </main>
  );
}
