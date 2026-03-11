// Uses Open-Meteo (free, no API key required)
// Drone thresholds: wind < 15mph, no rain, visibility > 3mi

export interface WeatherDay {
  date: string
  tempHigh: number
  tempLow: number
  windMax: number      // mph
  precipProb: number   // 0-100
  condition: string    // clear | cloudy | rain | storm
  flyable: boolean
  warning?: string
}

function getCondition(weatherCode: number): string {
  if (weatherCode === 0 || weatherCode === 1) return 'clear'
  if (weatherCode <= 3) return 'cloudy'
  if (weatherCode <= 67) return 'rain'
  return 'storm'
}

export async function getWeatherForecast(lat: number, lng: number, days = 7): Promise<WeatherDay[]> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=temperature_2m_max,temperature_2m_min,weathercode,windspeed_10m_max,precipitation_probability_max&wind_speed_unit=mph&temperature_unit=fahrenheit&timezone=America%2FChicago&forecast_days=${days}`

  const res = await fetch(url, { next: { revalidate: 3600 } })
  if (!res.ok) throw new Error('Weather fetch failed')

  const data = await res.json()
  const daily = data.daily

  return daily.time.map((date: string, i: number) => {
    const windMax = Math.round(daily.windspeed_10m_max[i])
    const precipProb = daily.precipitation_probability_max[i] ?? 0
    const weatherCode = daily.weathercode[i]
    const condition = getCondition(weatherCode)

    const flyable = windMax < 15 && precipProb < 30 && condition !== 'storm' && condition !== 'rain'

    let warning: string | undefined
    if (windMax >= 15) warning = `Wind ${windMax}mph`
    else if (precipProb >= 30) warning = `${precipProb}% rain`
    else if (condition === 'rain' || condition === 'storm') warning = `${condition}`

    return {
      date,
      tempHigh: Math.round(daily.temperature_2m_max[i]),
      tempLow: Math.round(daily.temperature_2m_min[i]),
      windMax,
      precipProb,
      condition,
      flyable,
      warning,
    }
  })
}
