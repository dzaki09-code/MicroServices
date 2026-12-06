// src/pages/ProductDetailPage.jsx
// Halaman detail: gambar, informasi produk, stok, tombol keranjang, dan daftar ulasan.

import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { getProductDetail } from '../api/aggregate'
import { addToCart } from '../api/cartApi'
import { deleteProduct } from '../api/productApi'
import { useAuth } from '../auth/AuthContext'
import AsyncView from '../components/AsyncView'
import ConfirmModal from '../components/ConfirmModal'
import { IconArrowLeft, IconBag } from '../components/Icons'
import ReviewForm from '../components/ReviewForm'
import StarRating from '../components/StarRating'
import { useAsync } from '../hooks/useAsync'
import { describeError, formatRupiah } from '../utils/format'
import { getProductImageSrc } from '../utils/productImage'

export default function ProductDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const { loading, data, error, reload } = useAsync(
    () => getProductDetail(id),
    [id],
  )

  const [quantity, setQuantity] = useState('1')
  const [adding, setAdding] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [cartMessage, setCartMessage] = useState(null)

  async function handleAddToCart() {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }

    const maxStock = Number(data?.product?.stock ?? 1)
    const amount = Math.min(maxStock, Math.max(1, Number(quantity) || 1))

    setAdding(true)
    setCartMessage(null)
    try {
      await addToCart(user.id, Number(id), amount)
      setCartMessage({
        type: 'success',
        text: 'Produk berhasil ditambahkan ke keranjang.',
      })
    } catch (err) {
      setCartMessage({
        type: 'error',
        text: describeError(err),
      })
    } finally {
      setAdding(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await deleteProduct(id)
      navigate('/')
    } catch (err) {
      setConfirmDelete(false)
      setCartMessage({
        type: 'error',
        text: describeError(err),
      })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="page-section">
      <Link to="/" className="back-link">
        <IconArrowLeft />
        <span>Kembali ke katalog</span>
      </Link>

      <AsyncView loading={loading} error={error} onRetry={reload}>
        {data && (
          <>
            <div className="detail-layout">
              <div className="detail-media">
                {data.product.image ? (
                  <img
                    src={getProductImageSrc(data.product.image)}
                    alt={data.product.name}
                  />
                ) : (
                  <span className="image-missing">Gambar tidak tersedia</span>
                )}
              </div>

              <div className="detail-info">
                <div className="detail-meta-row">
                  {data.product.stock > 0 ? (
                    <span className="stock-pill in-stock">
                      Tersedia · {data.product.stock} unit
                    </span>
                  ) : (
                    <span className="stock-pill out-stock">Stok Habis</span>
                  )}

                  {data.reviews && (
                    <StarRating
                      average={data.reviews.summary.average_rating}
                      total={data.reviews.summary.total_reviews}
                    />
                  )}
                </div>

                <h1>{data.product.name}</h1>

                <p className="detail-price">{formatRupiah(data.product.price)}</p>

                <p className="detail-description">
                  {data.product.description || 'Tidak ada deskripsi produk.'}
                </p>

                <div className="detail-actions">
                  <div className="qty-input-wrap">
                    <label htmlFor="detail-qty" className="sr-only">
                      Jumlah
                    </label>
                    <input
                      id="detail-qty"
                      type="number"
                      min="1"
                      max={Math.max(1, data.product.stock)}
                      value={quantity}
                      disabled={data.product.stock <= 0 || adding}
                      onChange={(e) => setQuantity(e.target.value)}
                    />
                  </div>

                  <button
                    type="button"
                    className="btn-primary"
                    disabled={data.product.stock <= 0 || adding}
                    onClick={handleAddToCart}
                  >
                    <IconBag size={17} />
                    <span>
                      {data.product.stock <= 0
                        ? 'Stok Habis'
                        : adding
                          ? 'Menambahkan...'
                          : 'Tambah ke Keranjang'}
                    </span>
                  </button>

                  {user?.role === 'admin' && (
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={() => setConfirmDelete(true)}
                    >
                      Hapus Produk
                    </button>
                  )}
                </div>

                {cartMessage && (
                  <div className={`alert alert-${cartMessage.type}`} role="status">
                    <span>{cartMessage.text}</span>
                    {cartMessage.type === 'success' && (
                      <Link to="/cart" className="alert-link">
                        Lihat Keranjang &rarr;
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>

            <section className="reviews-section" aria-labelledby="reviews-heading">
              <div className="reviews-grid">
                <div>
                  <h2 id="reviews-heading" className="section-heading">
                    Ulasan Pembeli
                  </h2>

                  {data.reviews ? (
                    <ul className="reviews-list">
                      {data.reviews.reviews.map((review) => (
                        <li key={review.id} className="review-card">
                          <div className="review-card-top">
                            <StarRating average={review.rating} total={1} compact />
                            <small className="muted">
                              User #{review.user_id} ·{' '}
                              {new Date(review.created_at).toLocaleDateString('id-ID')}
                            </small>
                          </div>
                          <p className="review-comment">
                            {review.comment || (
                              <em className="muted">Tanpa komentar</em>
                            )}
                          </p>
                        </li>
                      ))}

                      {data.reviews.reviews.length === 0 && (
                        <li className="empty-state">
                          <p className="muted">Belum ada ulasan untuk produk ini.</p>
                        </li>
                      )}
                    </ul>
                  ) : (
                    <p className="alert alert-error">
                      Ulasan tidak dapat dimuat saat ini.
                    </p>
                  )}
                </div>

                <div>
                  <ReviewForm productId={Number(id)} onCreated={reload} />
                </div>
              </div>
            </section>
          </>
        )}
      </AsyncView>

      <ConfirmModal
        open={confirmDelete}
        title="Hapus Produk?"
        description={`Produk "${data?.product?.name ?? ''}" akan dihapus secara permanen.`}
        confirmLabel="Ya, Hapus"
        danger
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </section>
  )
}
