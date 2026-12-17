import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import {
  QUEZON_LOCATIONS,
  REINA_LOCATIONS,
  type WeatherLocation,
} from '@/data/weather-locations';
import { AnimateNumber } from '@/components/weather/AnimateNumber';

/** Meteo (wi:) icons per WMO code. */
export function wmoIcon(code: number): { icon: string; color: string } {
  if (code === 0) return { icon: 'wi:day-sunny', color: 'text-amber-500' };
  if (code === 1 || code === 2) return { icon: 'wi:day-cloudy', color: 'text-amber-500' };
  if (code === 3) return { icon: 'wi:cloudy', color: 'text-slate-500' };
  if (code === 45 || code === 48) return { icon: 'wi:fog', color: 'text-slate-400' };
  if (code >= 51 && code <= 57) return { icon: 'wi:sprinkle', color: 'text-sky-500' };
  if (code >= 61 && code <= 67) return { icon: 'wi:rain', color: 'text-blue-500' };
  if (code >= 80 && code <= 82) return { icon: 'wi:showers', color: 'text-blue-600' };
  if (code >= 95) return { icon: 'wi:thunderstorm', color: 'text-purple-600' };
  return { icon: 'wi:day-cloudy', color: 'text-amber-500' };
}

const CACHE_TTL = 10 * 60 * 1000;
const cache = new Map<string, { at: number; data: CityCard[] }>();

interface CityCard {
  key: string;
  name: string;
  temp: number | null;
  heat: number | null;
  min: number | null;
  max: number | null;
  code: number | null;
}

/** Batched Open-Meteo call: current temp/heat/wmo + daily min/max for every card. */
function useCityCards(locations: WeatherLocation[]) {
  const [cards, setCards] = useState<CityCard[]>([]);
  const [loading, setLoading] = useState(false);

  const cacheKey = useMemo(() => locations.map(l => l.key).join(','), [locations]);

  useEffect(() => {
    const hit = cache.get(cacheKey);
    if (hit && Date.now() - hit.at < CACHE_TTL) {
      setCards(hit.data);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const lat = locations.map(l => l.lat).join(',');
    const lon = locations.map(l => l.lon).join(',');
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        '&current=temperature_2m,apparent_temperature,weather_code' +
        '&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=Asia%2FManila'
    )
      .then(r => r.json())
      .then(json => {
        const list = Array.isArray(json) ? json : [json];
        const data: CityCard[] = locations.map((l, i) => ({
          key: l.key,
          name: l.name,
          temp: list[i]?.current?.temperature_2m ?? null,
          heat: list[i]?.current?.apparent_temperature ?? null,
          code: list[i]?.current?.weather_code ?? null,
          min: list[i]?.daily?.temperature_2m_min?.[0] ?? null,
          max: list[i]?.daily?.temperature_2m_max?.[0] ?? null,
        }));
        cache.set(cacheKey, { at: Date.now(), data });
        if (!cancelled) setCards(data);
      })
      .catch(() => !cancelled && setCards([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [cacheKey, locations]);

  return { cards, loading };
}

const PER_PAGE = 6;

/** Grouped, paginated city squares. Clicking one drives the dashboard. */
export function CityGrid({
  activeKey,
  onSelect,
}: {
  activeKey: string;
  onSelect: (key: string) => void;
}) {
  const [group, setGroup] = useState<'reina' | 'quezon'>('reina');
  const [page, setPage] = useState(0);

  const source = group === 'reina' ? REINA_LOCATIONS : QUEZON_LOCATIONS;
  const { cards, loading } = useCityCards(source);
  const pageCount = Math.ceil(source.length / PER_PAGE);
  const visible = cards.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);

  const setGroupAndReset = (g: 'reina' | 'quezon') => {
    setGroup(g);
    setPage(0);
  };

  const groupTabs = (
    <div className="flex gap-1.5" role="group" aria-label="Location group">
      {(
        [
          { id: 'reina', label: 'REINA & Islands' },
          { id: 'quezon', label: 'Quezon' },
        ] as const
      ).map(g => (
        <button
          key={g.id}
          onClick={() => setGroupAndReset(g.id)}
          aria-pressed={group === g.id}
          className={`text-[11px] uppercase tracking-wider font-axis-navbar-focus px-3 py-1.5 transition-colors ${
            group === g.id
              ? 'bg-fantas-800 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-fantas-50 hover:text-fantas-800'
          }`}
        >
          {g.label}
        </button>
      ))}
    </div>
  );

  if (loading && !cards.length) {
    return (
      <div className="flex flex-col gap-2.5">
        {groupTabs}
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {source.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE).map(l => (
            <div key={l.key} className="aspect-square bg-gray-100 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      {groupTabs}
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
        {visible.map(c => {
          const w = c.code !== null ? wmoIcon(c.code) : null;
          const isActive = c.key === activeKey;
          return (
            <button
              key={c.key}
              onClick={() => onSelect(c.key)}
              aria-pressed={isActive}
              className={`flex flex-col items-center justify-center gap-1 text-center p-4 transition-colors ${
                isActive
                  ? 'bg-fantas-800 text-white ring-2 ring-fantas-700 ring-offset-1'
                  : 'bg-gray-50 text-gray-800 hover:bg-fantas-50'
              }`}
            >
              <span className="text-[10px] uppercase tracking-wider font-axis-navbar-focus truncate w-full">
                {c.name}
              </span>
              {w ? (
                <Icon icon={w.icon} className={`h-7 w-7 shrink-0 ${isActive ? 'text-white' : w.color}`} />
              ) : (
                <span className="h-7 w-7" />
              )}
              <span className="font-axis-number-focus text-xl leading-none">
                <AnimateNumber value={c.temp} suffix="°" />
              </span>
              <span className={`text-[10px] ${isActive ? 'text-white/80' : 'text-gray-500'}`}>
                {c.heat === null ? '' : (
                  <>
                    Feels like{' '}
                    <span className={`font-axis-number-focus ${isActive ? 'text-flamengo-300' : 'text-flamengo-600'}`}>
                      <AnimateNumber value={c.heat} suffix="°" />
                    </span>
                  </>
                )}
              </span>
              <span className="text-[10px] flex items-center gap-2 font-axis-titular-focus">
                <span className={`inline-flex items-center gap-1 ${isActive ? 'text-accent-200' : 'text-accent-700'}`}>
                  <span className={`size-2 ${isActive ? 'bg-accent-200' : 'bg-accent-500'}`} />
                  <AnimateNumber value={c.min} suffix="°" />
                </span>
                <span className={`inline-flex items-center gap-1 ${isActive ? 'text-flamengo-300' : 'text-flamengo-600'}`}>
                  <span className={`size-2 ${isActive ? 'bg-flamengo-300' : 'bg-flamengo-500'}`} />
                  <AnimateNumber value={c.max} suffix="°" />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {pageCount > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: pageCount }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i)}
              aria-label={`Page ${i + 1}`}
              aria-current={page === i}
              className={`size-2 transition-colors ${
                page === i ? 'bg-fantas-700' : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
