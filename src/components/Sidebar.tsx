'use client'
import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase'

const NAV_ITEMS = [
  { href: '/wardrobe', icon: '👗', label: 'Гардероб' },
  { href: '/outfit', icon: '✨', label: 'Підібрати лук' },
]

export default function Sidebar() {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  function navigate(href: string) {
    router.push(href)
    setOpen(false)
  }

  const navLinks = (
    <>
      <div
        onClick={() => navigate('/')}
        className="p-6 border-b cursor-pointer hover:bg-gray-50"
      >
        <h1 className="text-xl font-bold text-gray-900">👗 LookBook</h1>
        <p className="text-gray-400 text-sm mt-1">Твій розумний гардероб</p>
      </div>
      <nav className="flex-1 p-4">
        {NAV_ITEMS.map(item => (
          <button
            key={item.href}
            onClick={() => navigate(item.href)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 text-left transition-colors ${
              pathname === item.href
                ? 'bg-black text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span>{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="p-4 border-t">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100"
        >
          <span>🚪</span>
          <span className="font-medium">Вийти</span>
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden md:flex w-64 min-h-screen bg-white border-r flex-col">
        {navLinks}
      </div>

      {/* Mobile header */}
      <div style={{display: 'flex'}} className="fixed top-0 left-0 right-0 z-50 bg-white border-b px-4 py-3 justify-between items-center">

        <div onClick={() => navigate('/')} className="cursor-pointer">
          <h1 className="text-lg font-bold text-gray-900">👗 LookBook</h1>
        </div>
        <button
          onClick={() => setOpen(!open)}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-700 text-xl"
        >
          {open ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden fixed inset-0 z-40">
          <div
  className="absolute inset-0"
  style={{backgroundColor: 'rgba(0,0,0,0.15)'}}
  onClick={() => setOpen(false)}
/>
          <div className="absolute top-0 left-0 w-72 h-full bg-white shadow-xl flex flex-col pt-14">
            {navLinks}
          </div>
        </div>
      )}
    </>
  )
}