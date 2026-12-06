// src/components/ReviewForm.jsx
// Formulir untuk menulis review. Mengirim ke review-service lewat reviewApi.

import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { createReview } from '../api/reviewApi'
import { useAuth } from '../auth/AuthContext'
import { describeError } from '../utils/format'

export default function ReviewForm({ productId, onCreated }) {
  const { user } = useAuth()
  const location = useLocation()

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      await createReview({
        productId,
        userId: user.id,
        rating,
        comment,
      })

      setComment('')
      onCreated()
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  if (!user) {
    return (
      <div className="surface-card">
        <h3>Tulis Ulasan</h3>
        <p className="muted" style={{ marginTop: '0.5rem' }}>
          <Link to="/login" state={{ from: location.pathname }}>
            Masuk
          </Link>{' '}
          untuk menulis ulasan produk ini.
        </p>
      </div>
    )
  }

  return (
    <form className="surface-card form" onSubmit={handleSubmit}>
      <h3>Tulis Ulasan</h3>
      <p className="muted" style={{ fontSize: '0.85rem' }}>
        Mengulas sebagai {user.name}
      </p>

      <div className="form-field">
        <label htmlFor="review-rating">Rating</label>
        <select
          id="review-rating"
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} bintang
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="review-comment">Komentar</label>
        <textarea
          id="review-comment"
          rows="3"
          maxLength="1000"
          placeholder="Bagikan pengalaman Anda dengan produk ini..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>

      {error && (
        <p className="alert alert-error" role="alert">
          {describeError(error)}
        </p>
      )}

      <button type="submit" className="btn-primary" disabled={submitting}>
        {submitting ? 'Mengirim...' : 'Kirim Ulasan'}
      </button>
    </form>
  )
}
