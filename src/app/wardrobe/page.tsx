'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Layout from '@/components/Layout'

const CATEGORIES = [
  { value: 'outer', label: '🧥 Верхній одяг' },
  { value: 'middle', label: '🧶 Середній шар' },
  { value: 'top', label: '👕 Базовий верх' },
  { value: 'bottom', label: '👖 Низ' },
  { value: 'shoes', label: '👟 Взуття' },
  { value: 'accessories', label: '🧣 Аксесуари' },
]

type ClothingItem = {
  id: string
  name: string
  category: string
  tags: string[]
  image_url: string
}

export default function WardrobePage() {
  const [items, setItems] = useState<ClothingItem[]>([])
  const [name, setName] = useState('')
  const [category, setCategory] = useState('top')
  const [tags, setTags] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const supabase = createClient()
  const router = useRouter()

   async function fetchItems() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { data } = await supabase
      .from('clothing')
      .select('*')
      .order('created_at', { ascending: false })

    if (data) setItems(data)
  }

  useEffect(() => {
    fetchItems()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  async function handleDelete(id: string, imageUrl: string) {
  if (!confirm('Видалити цей одяг?')) return

  // Видаляємо фото зі Storage
  const path = imageUrl.split('/clothing-images/')[1]
  if (path) {
    await supabase.storage.from('clothing-images').remove([path])
  }

  // Видаляємо з БД
  await supabase.from('clothing').delete().eq('id', id)
  fetchItems()
}

  async function handleAdd() {
    if (!name || !file) return
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Upload photo
    const ext = file.name.split('.').pop()
    const path = `${user.id}/${Date.now()}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('clothing-images')
      .upload(path, file)

    if (uploadError) { setLoading(false); return }

    const { data: { publicUrl } } = supabase.storage
      .from('clothing-images')
      .getPublicUrl(path)

    // Save to DB
    const tagsArray = tags.split(',').map(t => t.trim()).filter(Boolean)
    await supabase.from('clothing').insert({
      user_id: user.id,
      name,
      category,
      tags: tagsArray,
      image_url: publicUrl,
    })

    setName('')
    setTags('')
    setFile(null)
    setPreview('')
    setShowForm(false)
    setLoading(false)
    fetchItems()
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  // Заміни return на:
return (
  <Layout>
    {/* Форма додавання — вузька по центру */}
    <div className="max-w-2xl mx-auto px-4 py-6">
      <button
        onClick={() => setShowForm(!showForm)}
        className="w-full border-2 border-dashed border-gray-300 rounded-2xl p-4 text-gray-500 hover:border-gray-400 mb-6"
      >
        + Додати одяг
      </button>

      {showForm && (
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-4">Новий одяг</h2>
          <div
            onClick={() => document.getElementById('file-input')?.click()}
            className="border-2 border-dashed border-gray-200 rounded-xl h-40 flex items-center justify-center mb-4 cursor-pointer overflow-hidden"
          >
            {preview
              ? <img src={preview} className="h-full w-full object-cover" />
              : <p className="text-gray-400">Натисни щоб завантажити фото</p>
            }
          </div>
          <input id="file-input" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          <input
            className="w-full border rounded-lg p-3 mb-3 text-gray-900 placeholder:text-gray-400"
            placeholder="Назва (напр. чорні джинси slim)"
            value={name}
            onChange={e => setName(e.target.value)}
          />
          <select
            className="w-full border rounded-lg p-3 mb-3 text-gray-900"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            {CATEGORIES.map(c => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <input
            className="w-full border rounded-lg p-3 mb-4 text-gray-900 placeholder:text-gray-400"
            placeholder="Теги через кому (напр. тепла, зимова, чорна)"
            value={tags}
            onChange={e => setTags(e.target.value)}
          />
          <button
            onClick={handleAdd}
            disabled={loading || !name || !file}
            className="w-full bg-black text-white rounded-lg p-3 font-medium disabled:opacity-50"
          >
            {loading ? 'Зберігаємо...' : 'Додати'}
          </button>
        </div>
      )}
    </div>

    {/* Картки — на всю ширину, згруповані по категоріях */}
<div className="px-4 pb-6">
  {items.length === 0
    ? <p className="text-center text-gray-400 mt-10">Гардероб порожній — додай перший одяг!</p>
    : CATEGORIES.map(cat => {
        const catItems = items.filter(item => item.category === cat.value)
        if (catItems.length === 0) return null
        return (
          <div key={cat.value} className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{cat.label}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {catItems.map(item => (
                <div key={item.id} className="bg-white rounded-2xl overflow-hidden shadow-sm relative">
                  <img src={item.image_url} className="w-full h-48 object-cover" />
                  <button
                    onClick={() => handleDelete(item.id, item.image_url)}
                    className="absolute top-2 right-2 bg-white rounded-full w-7 h-7 flex items-center justify-center text-gray-400 hover:text-red-500 shadow-sm"
                  >
                    ✕
                  </button>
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
        )
      })
  }
</div>
  </Layout>
)
}