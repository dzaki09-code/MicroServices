// src/pages/LoginPage.jsx
// Halaman login: username dan password, lalu kembali ke halaman yang tadi dituju.
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { describeError } from '../utils/format'

export default function LoginPage() {
  const { user, notice, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? '/'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  if (user) return <Navigate to={from} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await login(username, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err)
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-wrapper">
      <div className="auth-card">
        <span className="eyebrow">Selamat Datang</span>
        <h1>Masuk ke Akun</h1>
        <p className="muted auth-subtitle">
          Masuk untuk mengelola keranjang, melakukan checkout, dan memantau pesanan Anda.
        </p>

        {notice && (
          <p className="alert alert-info" role="status">
            {notice}
          </p>
        )}

        <form className="form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              value={username}
              autoComplete="username"
              placeholder="Masukkan username"
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              autoComplete="current-password"
              placeholder="Masukkan password"
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className="alert alert-error" role="alert">
              {describeError(error)}
            </p>
          )}

          <button type="submit" className="btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Memeriksa...' : 'Masuk'}
          </button>
        </form>

      </div>
    </section>
  )
}
