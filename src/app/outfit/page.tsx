'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Layout from '@/components/Layout'

type ClothingItem = {
  id: string
  name: string
  category: string
  tags: string[]
  image_url: string
}

type Weather = {
  temp: number
  feels_like: number
  humidity: number
  wind: number
  description: string
  uv: number
  rain: boolean
  city: string
}

type OutfitResult = {
  ids: string[]
  advice: string
  missing: string | null
}

export default function OutfitPage() {
  const [city, setCity] = useState('Kyiv')
  const [weather, setWeather] = useState<Weather | null>(null)
  const [outfit, setOutfit] = useState<ClothingItem[]>([])
  const [advice, setAdvice] = useState('')
  const [missing, setMissing] = useState('')
  const [loading, setLoading] = useState(false)
  const [weatherLoading, setWeatherLoading] = useState(false)
  const [error, setError] = useState('')
  const [event, setEvent] = useState('повсякденне')
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    if (!city) return
    const timer = setTimeout(() => {
      fetchWeather(city)
    }, 600)
    return () => clearTimeout(timer)
  }, [city])

  async function fetchWeather(cityName: string) {
    setWeatherLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/weather?city=${encodeURIComponent(cityName)}`)
      const data = await res.json()
      if (data.error) { setError(data.error); return }
      setWeather(data)
    } catch {
      setError('Не вдалось отримати погоду')
    } finally {
      setWeatherLoading(false)
    }
  }

  async function handleGetOutfit() {
    if (!weather) return
    setLoading(true)
    setOutfit([])
    setAdvice('')
    setMissing('')
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { data: clothes } = await supabase
      .from('clothing')
      .select('*')

    if (!clothes || clothes.length === 0) {
      setError('Гардероб порожній! Спочатку додай одяг.')
      setLoading(false)
      return
    }

    try {
      const res = await fetch('/api/outfit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ weather, clothes, event }),
      })
      const data: OutfitResult = await res.json()

      const selectedItems = data.ids
        .map((id: string) => clothes.find(c => c.id === id))
        .filter((item): item is ClothingItem => Boolean(item))

      setOutfit(selectedItems)
      setAdvice(data.advice || '')
      setMissing(data.missing || '')
    } catch {
      setError('Помилка підбору луку')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">✨ Підібрати лук</h2>

        {/* City input */}
        <div className="bg-white rounded-2xl p-4 shadow-sm mb-4">
          <input
            className="w-full border rounded-lg p-3 text-gray-900 placeholder:text-gray-400"
            placeholder="Введи місто"
            value={city}
            onChange={e => setCity(e.target.value)}
          />
        </div>

        {/* Event selector */}
        <div className="bg-white rounded-2xl p-4 shadow-sm mb-4">
          <p className="text-sm font-medium text-gray-700 mb-3">Куди йдеш?</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: 'офіс', label: '🏢 Офіс' },
              { value: 'вечірка', label: '🎉 Вечірка' },
              { value: 'спорт', label: '🏃 Спорт' },
              { value: 'побачення', label: '🍽️ Побачення' },
              { value: 'повсякденне', label: '🛒 Повсякденне' },
              { value: 'навчання', label: '🎓 Навчання' },
            ].map(e => (
              <button
                key={e.value}
                onClick={() => setEvent(e.value)}
                className={`p-2 rounded-xl text-sm font-medium transition-colors ${
                  event === e.value
                    ? 'bg-black text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {e.label}
              </button>
            ))}
          </div>
        </div>

        {/* Weather block */}
        {weatherLoading && <p className="text-gray-400 text-sm mb-4">Завантаження погоди...</p>}
        {weather && !weatherLoading && (
          <div className="bg-white rounded-2xl p-5 shadow-sm mb-6">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="text-gray-400 text-sm">📍 {weather.city}</p>
                <p className="text-3xl font-bold text-gray-900">{weather.temp}°C</p>
                <p className="text-gray-500 capitalize">{weather.description}</p>
              </div>
              <div className="text-right text-sm text-gray-500 space-y-1">
                <p>🌡️ Відчувається {weather.feels_like}°C</p>
                <p>💧 Вологість {weather.humidity}%</p>
                <p>💨 Вітер {weather.wind} м/с</p>
                {weather.rain && <p>🌧️ Опади</p>}
              </div>
            </div>
            <div className={`rounded-xl p-3 text-sm font-medium ${
              weather.uv >= 6
                ? 'bg-orange-50 text-orange-700'
                : 'bg-green-50 text-green-700'
            }`}>
              {weather.uv >= 6
                ? `☀️ УФ-індекс ${weather.uv} — потрібен сонцезахист!`
                : `✅ УФ-індекс ${weather.uv} — сонцезахист не обов'язковий`
              }
            </div>
          </div>
        )}

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        {/* Get outfit button */}
        <button
          onClick={handleGetOutfit}
          disabled={loading || !weather}
          className="w-full bg-black text-white rounded-xl p-4 font-medium text-lg hover:bg-gray-800 disabled:opacity-50 mb-6"
        >
          {loading ? 'Підбираємо лук...' : '✨ Підібрати лук під погоду'}
        </button>

        {/* Outfit result */}
        {outfit.length > 0 && (
          <div>
            {advice && (
              <div className="bg-blue-50 rounded-2xl p-4 mb-4 text-blue-800 text-sm">
                💬 {advice}
              </div>
            )}
            {missing && (
              <div className="bg-orange-50 rounded-2xl p-4 mb-4 text-orange-800 text-sm">
                ⚠️ {missing}
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              {outfit.map(item => (
                <div key={item.id} className="bg-white rounded-2xl overflow-hidden shadow-sm">
                  <img src={item.image_url} className="w-full h-48 object-cover" />
                  <div className="p-3">
                    <p className="font-medium text-gray-900 text-sm">{item.name}</p>
                    {item.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {item.tags.map(tag => (
                          <span key={tag} className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}