'use client'
import { useState, useEffect, Suspense } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter, useSearchParams } from 'next/navigation'

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()
  const searchParams = useSearchParams()
  const [isSignUp, setIsSignUp] = useState(searchParams.get('signup') === 'true')

  async function handleSubmit() {
    setError('')

    if (isSignUp) {
      if (!name) { setError("Введи своє ім'я"); return }
      if (password !== confirmPassword) { setError('Паролі не співпадають'); return }
      if (password.length < 6) { setError('Пароль мінімум 6 символів'); return }
    }

    setLoading(true)

    const { error } = isSignUp
      ? await supabase.auth.signUp({ email, password, options: { data: { name } } })
      : await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
    } else {
      router.push('/')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-2 text-center text-gray-900">👗 LookBook</h1>
        <p className="text-center text-gray-400 text-sm mb-6">
          {isSignUp ? 'Створи свій акаунт' : 'Увійди в свій акаунт'}
        </p>

        {isSignUp && (
          <input
            className="w-full border rounded-lg p-3 mb-3 text-gray-900 placeholder:text-gray-400"
            placeholder="Твоє ім'я"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        )}

        <input
          className="w-full border rounded-lg p-3 mb-3 text-gray-900 placeholder:text-gray-400"
          placeholder="Email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <input
          className="w-full border rounded-lg p-3 mb-3 text-gray-900 placeholder:text-gray-400"
          placeholder="Пароль"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />

        {isSignUp && (
          <input
            className="w-full border rounded-lg p-3 mb-3 text-gray-900 placeholder:text-gray-400"
            placeholder="Підтвердження пароля"
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
          />
        )}

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-black text-white rounded-lg p-3 font-medium hover:bg-gray-800 disabled:opacity-50 mt-1"
        >
          {loading ? 'Завантаження...' : isSignUp ? 'Зареєструватись' : 'Увійти'}
        </button>

        <p className="text-center text-sm text-gray-500 mt-4">
          {isSignUp ? (
            <>Вже є акаунт?{' '}
              <span className="text-black font-medium cursor-pointer hover:underline" onClick={() => { setIsSignUp(false); setError('') }}>
                Увійти
              </span>
            </>
          ) : (
            <>Немає акаунту?{' '}
              <span className="text-black font-medium cursor-pointer hover:underline" onClick={() => { setIsSignUp(true); setError('') }}>
                Зареєструватись
              </span>
            </>
          )}
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}