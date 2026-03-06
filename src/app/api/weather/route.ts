import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const city = request.nextUrl.searchParams.get('city') || 'Kyiv'

  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.OPENWEATHER_API_KEY}&units=metric&lang=ua`
  )
  const weather = await res.json()
  
  if (weather.cod !== 200) {
    return NextResponse.json({ error: 'Місто не знайдено' }, { status: 400 })
  }

  // UV index — окремий запит
  const uvRes = await fetch(
    `https://api.openweathermap.org/data/2.5/uvi?lat=${weather.coord.lat}&lon=${weather.coord.lon}&appid=${process.env.OPENWEATHER_API_KEY}`
  )
  const uvData = await uvRes.json()

  return NextResponse.json({
    city: weather.name,
    temp: Math.round(weather.main.temp),
    feels_like: Math.round(weather.main.feels_like),
    humidity: weather.main.humidity,
    wind: Math.round(weather.wind.speed),
    description: weather.weather[0].description,
    precipitation: weather.rain?.['1h'] || weather.snow?.['1h'] || 0,
    uv: uvData.value || 0,
  })
}