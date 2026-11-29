import {
  ComposedChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import type { HourlyChartProps } from '../types/weather'
import { celsiusToFahrenheit } from '../utils/weatherHelpers'

// Recharts takes raw colour values, so mirror the tokens from tailwind.config.js here
const C = {
  accent: '#1d5fd1',
  rain: '#1f6fd6',
  ink: '#0f1b2d',
  ink2: '#4a5a70',
  line: '#dbe3ee',
  lineSoft: '#e6ecf3',
  steel: '#b7c4d6',
}
const SKY = C.accent
const RAIN = C.rain
const TICK = { fill: C.ink2, fontSize: 12, fontFamily: 'Barlow, system-ui, sans-serif' }

export function HourlyChart({ hours, unit }: HourlyChartProps) {
  const data = hours.map((h, i) => ({
    hour: i === 0 ? 'Now' : new Date(h.time).toLocaleTimeString('en-US', { hour: 'numeric', hour12: true }),
    temp: unit === 'F' ? celsiusToFahrenheit(h.temperature) : Math.round(h.temperature),
    precip: h.precipitation,
  }))

  const hasRain = data.some((d) => d.precip > 0)

  // Even-step y ticks (2° for narrow ranges, 5° otherwise)
  const temps = data.map((d) => d.temp)
  const lo = temps.length ? Math.min(...temps) : 0
  const hi = temps.length ? Math.max(...temps) : 10
  const step = hi - lo > 12 ? 5 : 2
  const yMin = Math.floor((lo - 1) / step) * step
  const yMax = Math.ceil((hi + 1) / step) * step
  const ticks = Array.from({ length: (yMax - yMin) / step + 1 }, (_, i) => yMin + i * step)

  return (
    <div className="flex-1 flex flex-col px-2 pb-3">
      {/* Absolute inner box: the chart fills whatever height the row gives it without feeding back into layout */}
      <div className="relative h-[230px] lg:h-auto lg:flex-1 lg:min-h-[260px]">
      <div className="absolute inset-0">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
          <defs>
            <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={SKY} stopOpacity={0.18} />
              <stop offset="100%" stopColor={SKY} stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid stroke={C.lineSoft} vertical={false} />

          <XAxis dataKey="hour" tick={TICK} tickLine={false} axisLine={{ stroke: C.line }} interval={3} />

          <YAxis
            yAxisId="t"
            tick={TICK}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}°`}
            domain={[yMin, yMax]}
            ticks={ticks}
            interval={0}
          />
          <YAxis yAxisId="p" orientation="right" hide domain={[0, (max: number) => Math.max(max * 3, 3)]} />

          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: `1px solid ${C.line}`,
              borderRadius: '10px',
              boxShadow: '0 8px 24px -6px rgba(15,27,45,0.18)',
              padding: '8px 12px',
              fontFamily: 'Barlow, system-ui, sans-serif',
            }}
            labelStyle={{ color: C.ink, fontWeight: 700, marginBottom: 2 }}
            itemStyle={{ color: C.ink2, fontSize: 14, padding: 0 }}
            formatter={(val, name) => [
              name === 'temp' ? `${val}°${unit}` : `${val} mm`,
              name === 'temp' ? 'Temperature' : 'Precipitation',
            ]}
            cursor={{ stroke: C.steel, strokeWidth: 1 }}
          />

          {hasRain && <Bar yAxisId="p" dataKey="precip" fill={RAIN} fillOpacity={0.35} radius={[3, 3, 0, 0]} barSize={8} isAnimationActive={false} />}
          <Area
            yAxisId="t"
            type="monotone"
            dataKey="temp"
            stroke={SKY}
            strokeWidth={2.5}
            fill="url(#tempFill)"
            dot={false}
            isAnimationActive={false}
            activeDot={{ r: 5, fill: SKY, stroke: '#fff', strokeWidth: 2 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
      </div>
      </div>
      <p className="px-3 mt-1 flex items-center gap-4 text-sm text-ink-2">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 h-[3px] rounded-full" style={{ backgroundColor: SKY }} aria-hidden="true" />
          Temperature
        </span>
        {hasRain ? (
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-2 h-3 rounded-sm opacity-40" style={{ backgroundColor: RAIN }} aria-hidden="true" />
            Precipitation (mm)
          </span>
        ) : (
          <span>No rain expected</span>
        )}
      </p>
    </div>
  )
}
