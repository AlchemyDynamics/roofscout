'use client'

import { useEffect, useState } from 'react'

interface WeatherDay {
  date: string
  tempHigh: number
  tempLow: number
  windMax: number
  precipProb: number
  condition: string
  flyable: boolean
  warning?: string
}

const CONDITION_EMOJI: Record<string, string> = {
  clear: '☀️',
  cloudy: '⛅',
  rain: '🌧️',
  storm: '⛈️',
}

export default function WeatherStrip() {
  const [forecast, setForecast] = useState<WeatherDay[]>([])

  useEffect(() => {
    fetch('/api/weather')
      .then((r) => r.json())
      .then(setForecast)
      .catch(console.error)
  }, [])

  if (forecast.length === 0) return null

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
        7-Day Flying Conditions
      </h2>
      <div className="grid grid-cols-7 gap-1">
        {forecast.map((day) => {
          const date = new Date(day.date + 'T12:00:00')
          return (
            <div
              key={day.date}
              className={`text-center rounded-lg p-2 text-xs ${
                day.flyable ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
              }`}
            >
              <div className="font-medium">
                {date.toLocaleDateString('en-US', { weekday: 'short' })}
              </div>
              <div className="text-lg leading-none my-1">
                {CONDITION_EMOJI[day.condition] || '🌡️'}
              </div>
              <div>{day.tempHigh}°</div>
              {day.warning && (
                <div className="text-xs opacity-75 leading-tight mt-0.5">{day.warning}</div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
