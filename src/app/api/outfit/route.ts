import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

type ClothingItem = {
  id: string
  name: string
  category: string
  tags: string[]
  image_url: string
}

export async function POST(request: NextRequest) {

  const { weather, clothes, event } = await request.json()

  const clothesList = clothes.map((c: ClothingItem) =>
  `ID: ${c.id} | Назва: ${c.name} | Категорія: ${c.category} | Теги: ${c.tags?.join(', ')}`
).join('\n')

const prompt = `Ти досвідчений стиліст-друг. Твоє завдання — підібрати практичний і стильний аутфіт з наявного гардеробу.

ПОГОДА:
- Температура: ${weather.temp}°C (відчувається як ${weather.feels_like}°C)
- Вологість: ${weather.humidity}%
- Вітер: ${weather.wind} м/с
- Опис: ${weather.description}
- Опади: ${weather.rain ? 'є' : 'немає'}
- УФ-індекс: ${weather.uv}

ПОДІЯ: ${event}

ГАРДЕРОБ:
${clothesList}

Думай як людина яка збирається виходити на вулицю:
- При температурі нижче 15°C потрібен теплий верхній шар або куртка
- При температурі нижче 10°C без куртки/вітровки виходити холодно
- Стиль має відповідати події але комфорт і тепло важливіші
- Якщо в гардеробі немає ідеального варіанту — запропонуй найкращий варіант навіть якщо його немає але і порадь з того що є не включаючи в аутфіт
- Не радь літній одяг в холодну погоду і навпаки якщо заняття на вулиці
- Якщо речі класичні то відповідно вони не підходять для спорту

Відповідай ТІЛЬКИ JSON:
{
  "ids": ["точний_id_1", "точний_id_2"],
  "advice": "природна порада як від друга — чому саме цей лук і як він підходить під погоду та подію",
  "missing": "що варто мати в гардеробі для цієї ситуації, і чому деякі з твоїх речей не підходять для цього випадку (якщо є)"
}`

  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
  })

  const text = completion.choices[0].message.content || ''

  try {
    const clean = text.replace(/```json|```/g, '').trim()
    const result = JSON.parse(clean)
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({ error: 'Помилка парсингу відповіді' }, { status: 500 })
  }
}