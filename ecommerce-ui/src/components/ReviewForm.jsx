// src/components/ReviewForm.jsx

// Formulir untuk menulis review.
// Mengirim ke review-service lewat reviewApi.

import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { createReview } from '../api/reviewApi'
import { describeError } from '../utils/format'

export default function ReviewForm({ productId, onCreated }) {
  const { user } = useAuth()
  const location = useLocation()
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault() // cegah browser memuat ulang halaman

    setSubmitting(true)
    setError(null)

    try {
      await createReview({ productId, userId: user.id, rating, comment })

      setComment('')
      onCreated() // beri tahu halaman induk supaya daftar review dimuat ulang
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }
  if (!user) {
    return (
      <p className="muted">
        <Link to="/login" state={{ from: location.pathname }}>
          Masuk
        </Link>{' '}
        untuk menulis review.
      </p>
    )
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <p className="form-heading">✍️ Tulis Ulasan Kamu</p>

      <label>
        Rating
        <select
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {'⭐'.repeat(n)} — {n} bintang
            </option>
          ))}
        </select>
      </label>

      <label>
        Ulasan
        <textarea
          rows="4"
          maxLength="1000"
          placeholder="Ceritakan pengalamanmu dengan produk ini..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </label>

      {error && (
        <p className="alert alert-error">
          {describeError(error)}
        </p>
      )}

      <button type="submit" disabled={submitting}>
        {submitting ? 'Mengirim...' : 'Kirim Ulasan'}
      </button>
    </form>
  )
}
