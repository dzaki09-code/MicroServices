// src/components/AsyncView.jsx
// Menampilkan status memuat atau error, dan isi halaman hanya kalau data sudah siap.

export default function AsyncView({ loading, error, onRetry, children }) {
  if (loading) {
    return (
      <div className="loading-state" role="status" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        <span className="muted">Memuat data...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="alert alert-error alert-retry" role="alert">
        <p>{error.message}</p>
        <button type="button" className="btn-ghost btn-sm" onClick={onRetry}>
          Coba lagi
        </button>
      </div>
    )
  }

  return children
}
