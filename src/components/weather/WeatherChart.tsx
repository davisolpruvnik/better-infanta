import { useEffect, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

type SeriesId = 'temp' | 'heat';

const SERIES: { id: SeriesId; label: string; color: string; unit: string }[] = [
  { id: 'temp', label: 'Temperature', color: '#0f766e', unit: '°' },
  { id: 'heat', label: 'Heat index', color: '#f59e0b', unit: '°' },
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
    setSeries([]); // clear the old town's data immediately: skeleton, then a fresh draw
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
        const times: string[] = (h.time ?? []).slice(start, start + 24);
        const temps: number[] = h.temperature_2m ?? [];
        const heats: number[] = h.apparent_temperature ?? [];
        const rains: number[] = h.precipitation ?? [];
        const rainChances: number[] = h.precipitation_probability ?? [];
        setSeries(
          times.map((t: string, i: number) => {
            const k = start + i;
            return {
              time: t.slice(11, 16),
              temp: temps.at(k) ?? null,
              heat: heats.at(k) ?? null,
              rain: rains.at(k) ?? null,
              rainChance: rainChances.at(k) ?? null,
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

export function WeatherChart({ location }: { location: { lat: number; lon: number } }) {
  const series = useHourlySeries(location);
  const [hidden, setHidden] = useState<SeriesId[]>([]);
  const nowTime = series[1]?.time;

  const toggle = (id: SeriesId) =>
    setHidden(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : prev.length > 0 ? [...prev, id] : prev
    );

  const active = SERIES.filter(s => !hidden.includes(s.id));

      if (!series.length) {
    return (
      <div className="flex flex-col gap-3">
        {/* reserve the series-toggle row's height */}
        <div className="h-7" />
        {/* reserve the chart's exact height */}
        <div className="h-[220px] animate-pulse bg-gray-100" />
        {/* reserve the caption line */}
        <div className="h-[10px]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Series toggles */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Chart series">
        {SERIES.map(s => {
          const on = !hidden.includes(s.id);
          return (
            <button
              key={s.id}
              onClick={() => toggle(s.id)}
              aria-pressed={on}
              className={`flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full border transition-colors ${
                on
                  ? 'border-transparent text-white'
                  : 'border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-800'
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

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={series} margin={{ top: 14, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="time"
            ticks={series.filter((_, i) => i % 4 === 1).map(p => p.time)}
            tick={{ fontSize: 10, fill: '#94a3b8', className: 'font-axis-sng-indlab-value' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            width={34}
            domain={['auto', 'auto']}
            tick={{ fontSize: 10, fill: '#94a,3b8', className: 'font-axis-navbar-focus' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ stroke: '#94a3b8', strokeWidth: 1 }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              // Area and Line share the same dataKey, so the payload has each series twice — dedupe.
              const seen = new Set<string>();
              const entries = payload.filter(p => {
                const k = String(p.dataKey);
                if (seen.has(k) || p.value == null) return false;
                seen.add(k);
                return true;
              });
              return (
                <div className="bg-white border border-gray-200 shadow-sm px-2.5 py-1.5 text-[11px]">
                  <p className="font-axis-navbar-focus text-gray-500">{label}</p>
                  {entries.map(p => {
                    const s = SERIES.find(x => x.id === p.dataKey)!;
                    return (
                      <p key={p.dataKey as string} className="flex items-center gap-1.5 text-gray-800">
                        <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                        {s.label}{' '}
                        <span className="font-axis-number-focus">
                          {typeof p.value === 'number' ? Math.round(p.value * 10) / 10 : '—'}
                          {s.unit}
                        </span>
                      </p>
                    );
                  })}
                </div>
              );
            }}
          />

          {nowTime && (
            <ReferenceLine
              x={nowTime}
              stroke="#cbd5e1"
              strokeDasharray="3 3"
              label={{ value: 'now', position: 'insideTopRight', fontSize: 8, fill: '#94a3b8' }}
            />
          )}

          {active.map(s => (
            <Line
              key={s.id}
              type="monotone"
              dataKey={s.id}
              stroke={s.color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3, fill: '#fff', stroke: s.color, strokeWidth: 2 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>

      <p className="text-[10px] text-gray-400 uppercase tracking-wider font-axis-navbar-focus">
        Next 24 hours · temperature (°C)
      </p>
    </div>
  );
}

