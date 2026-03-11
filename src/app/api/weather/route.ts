import { NextRequest, NextResponse } from 'next/server'
import { getWeatherForecast } from '@/lib/weather'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const lat = parseFloat(searchParams.get('lat') || '29.4241')
  const lng = parseFloat(searchParams.get('lng') || '-98.4936')

  try {
    const forecast = await getWeatherForecast(lat, lng)
    return NextResponse.json(forecast)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch weather' }, { status: 500 })
  }
}
