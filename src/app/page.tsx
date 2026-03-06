'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

const NAV_ITEMS = [
  { href: '/wardrobe', icon: '👗', label: 'Гардероб' },
  { href: '/outfit', icon: '✨', label: 'Підібрати лук' },
]

export default function HomePage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }
    getUser()
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
    setMobileOpen(false)
  }

  return (
    <div className="flex min-h-screen bg-gray-50">

      {/* Desktop sidebar */}
      <div className="hidden md:flex w-64 min-h-screen bg-white border-r flex-col">
        <div onClick={() => router.push('/')} className="p-6 border-b cursor-pointer hover:bg-gray-50">
          <h1 className="text-xl font-bold text-gray-900">👗 LookBook</h1>
          <p className="text-gray-400 text-sm mt-1">Твій розумний гардероб</p>
        </div>
        <nav className="flex-1 p-4">
          {!loading && (
            user ? (
              <>
                {NAV_ITEMS.map(item => (
                  <Link key={item.href} href={item.href}>
                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 text-gray-600 hover:bg-gray-100">
                      <span>{item.icon}</span>
                      <span className="font-medium">{item.label}</span>
                    </button>
                  </Link>
                ))}
              </>
            ) : (
              <>
                <Link href="/login">
                  <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 text-gray-600 hover:bg-gray-100">
                    <span>🔑</span><span className="font-medium">Увійти</span>
                  </button>
                </Link>
                <Link href="/login?signup=true">
                  <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 text-gray-600 hover:bg-gray-100">
                    <span>✏️</span><span className="font-medium">Зареєструватись</span>
                  </button>
                </Link>
              </>
            )
          )}
        </nav>
        {user && (
          <div className="p-4 border-t">
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100">
              <span>🚪</span><span className="font-medium">Вийти</span>
            </button>
          </div>
        )}
      </div>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b px-4 py-3 flex justify-between items-center">
        <div onClick={() => router.push('/')} className="cursor-pointer">
          <h1 className="text-lg font-bold text-gray-900">👗 LookBook</h1>
        </div>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-700 text-xl">
          {mobileOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40">
         <div className="absolute inset-0 bg-black" style={{backgroundColor: 'rgba(0,0,0,0.15)'}} onClick={() => setMobileOpen(false)} />
          <div className="absolute top-0 left-0 w-72 h-full bg-white shadow-xl flex flex-col pt-14">
            <nav className="flex-1 p-4">
              {!loading && (
                user ? (
                  <>
                    {NAV_ITEMS.map(item => (
                      <Link key={item.href} href={item.href}>
                        <button onClick={() => setMobileOpen(false)} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 text-gray-600 hover:bg-gray-100">
                          <span>{item.icon}</span>
                          <span className="font-medium">{item.label}</span>
                        </button>
                      </Link>
                    ))}
                  </>
                ) : (
                  <>
                    <Link href="/login">
                      <button onClick={() => setMobileOpen(false)} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 text-gray-600 hover:bg-gray-100">
                        <span>🔑</span><span className="font-medium">Увійти</span>
                      </button>
                    </Link>
                    <Link href="/login?signup=true">
                      <button onClick={() => setMobileOpen(false)} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 text-gray-600 hover:bg-gray-100">
                        <span>✏️</span><span className="font-medium">Зареєструватись</span>
                      </button>
                    </Link>
                  </>
                )
              )}
            </nav>
            {user && (
              <div className="p-4 border-t">
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100">
                  <span>🚪</span><span className="font-medium">Вийти</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center px-8 pt-14 md:pt-0">
        <div className="max-w-lg text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Одягайся розумно 🌤️
          </h2>
          <p className="text-gray-500 text-lg mb-8">
            LookBook підбирає лук з твого гардеробу під погоду. Температура, вологість, опади, вітер і УФ-індекс — все враховується.
          </p>
          <div className="grid grid-cols-2 gap-4 mb-8 text-left">
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <p className="text-2xl mb-2">👗</p>
              <p className="font-semibold text-gray-900">Твій гардероб</p>
              <p className="text-gray-400 text-sm mt-1">Додавай одяг з фото і тегами</p>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <p className="text-2xl mb-2">🌤️</p>
              <p className="font-semibold text-gray-900">Погода в реалтаймі</p>
              <p className="text-gray-400 text-sm mt-1">Автоматично по твоєму місту</p>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <p className="text-2xl mb-2">✨</p>
              <p className="font-semibold text-gray-900">ШІ-підбір луку</p>
              <p className="text-gray-400 text-sm mt-1">Groq підбирає ідеальний аутфіт</p>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <p className="text-2xl mb-2">🧴</p>
              <p className="font-semibold text-gray-900">УФ-індекс</p>
              <p className="text-gray-400 text-sm mt-1">Нагадає про сонцезахист</p>
            </div>
          </div>
          {!user ? (
            <Link href="/login">
              <button className="bg-black text-white px-8 py-3 rounded-xl font-medium hover:bg-gray-800">
                Почати безкоштовно →
              </button>
            </Link>
          ) : (
            <Link href="/wardrobe">
              <button className="bg-black text-white px-8 py-3 rounded-xl font-medium hover:bg-gray-800">
                Мій гардероб →
              </button>
            </Link>
          )}
        </div>
      </main>
    </div>
  )
}