// src/pages/CartPage.jsx
// Halaman keranjang: isi dari cart-service, detail dari product-service, checkout ke order-service.

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getCartDetail } from '../api/aggregate'
import { clearCart, removeCartItem, updateCartItem } from '../api/cartApi'
import { checkoutOrder } from '../api/orderApi'
import { useAuth } from '../auth/AuthContext'
import AsyncView from '../components/AsyncView'
import ConfirmModal from '../components/ConfirmModal'
import { IconBag, IconTrash } from '../components/Icons'
import { useAsync } from '../hooks/useAsync'
import { describeError, formatRupiah } from '../utils/format'
import { getProductImageSrc } from '../utils/productImage'

export default function CartPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const userId = user.id

  const { loading, data, error, reload } = useAsync(
    () => getCartDetail(userId),
    [userId],
  )

  const [busy, setBusy] = useState(false)
  const [checkingOut, setCheckingOut] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [actionError, setActionError] = useState(null)

  async function run(action) {
    setActionError(null)
    setBusy(true)
    try {
      await action()
      reload()
    } catch (err) {
      setActionError(err)
    } finally {
      setBusy(false)
    }
  }

  async function handleCheckout() {
    setActionError(null)
    setCheckingOut(true)
    try {
      const order = await checkoutOrder(userId)
      navigate(`/orders/${order.id}`, { state: { justCreated: true } })
    } catch (err) {
      setActionError(err)
    } finally {
      setCheckingOut(false)
    }
  }

  async function handleClearCart() {
    await run(() => clearCart(userId))
    setConfirmClear(false)
  }

  const hasUnavailableItem = data?.items?.some(
    (item) => !item.product || item.quantity > Number(item.product.stock),
  )

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <span className="eyebrow">Belanjaan Anda</span>
          <h1>Keranjang</h1>
        </div>
        {data && data.items.length > 0 && (
          <button
            type="button"
            className="btn-ghost btn-sm"
            disabled={busy || checkingOut}
            onClick={() => setConfirmClear(true)}
          >
            <IconTrash />
            <span>Kosongkan</span>
          </button>
        )}
      </div>

      {actionError && (
        <p className="alert alert-error" role="alert">
          {describeError(actionError)}
        </p>
      )}

      <AsyncView loading={loading} error={error} onRetry={reload}>
        {data && data.items.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">
              <IconBag size={28} />
            </div>
            <h2>Keranjang masih kosong</h2>
            <p className="muted">
              Temukan produk pilihan Anda dan tambahkan ke keranjang untuk mulai checkout.
            </p>
            <Link to="/" className="btn-primary">
              Lihat Katalog Produk
            </Link>
          </div>
        )}

        {data && data.items.length > 0 && (
          <div className="cart-layout">
            <div className="cart-items-list">
              {data.items.map((item) => {
                const product = item.product
                const outOfStock = product && item.quantity > Number(product.stock)
                const atMaxStock = product && item.quantity >= Number(product.stock)

                return (
                  <article key={item.id} className="cart-item-card">
                    <div className="cart-item-thumb">
                      {product?.image ? (
                        <img src={getProductImageSrc(product.image)} alt={product.name} />
                      ) : (
                        <span className="image-missing">No Img</span>
                      )}
                    </div>

                    <div className="cart-item-info">
                      {product ? (
                        <Link to={`/products/${product.id}`} className="cart-item-title">
                          {product.name}
                        </Link>
                      ) : (
                        <span className="muted">Produk tidak tersedia</span>
                      )}

                      <p className="cart-item-price">
                        {product ? formatRupiah(product.price) : '-'}
                      </p>

                      {outOfStock && (
                        <p className="stock-warning">
                          Stok tersisa {product.stock} unit — kurangi jumlah sebelum checkout.
                        </p>
                      )}
                    </div>

                    <div className="cart-item-controls">
                      <div className="qty-stepper">
                        <button
                          type="button"
                          aria-label={`Kurangi jumlah ${product?.name ?? 'produk'}`}
                          disabled={busy || checkingOut || item.quantity <= 1}
                          onClick={() =>
                            run(() => updateCartItem(item.id, item.quantity - 1))
                          }
                        >
                          −
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Tambah jumlah ${product?.name ?? 'produk'}`}
                          disabled={busy || checkingOut || atMaxStock}
                          onClick={() =>
                            run(() => updateCartItem(item.id, item.quantity + 1))
                          }
                        >
                          +
                        </button>
                      </div>

                      <p className="cart-item-subtotal">
                        {product
                          ? formatRupiah(Number(product.price) * item.quantity)
                          : '-'}
                      </p>

                      <button
                        type="button"
                        className="icon-btn-danger"
                        aria-label={`Hapus ${product?.name ?? 'item'} dari keranjang`}
                        disabled={busy || checkingOut}
                        onClick={() => run(() => removeCartItem(item.id))}
                      >
                        <IconTrash />
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>

            <aside className="summary-card">
              <h2>Ringkasan Belanja</h2>
              <dl className="summary-list">
                <div className="summary-row">
                  <dt>Total Item</dt>
                  <dd>{data.totalItems} unit</dd>
                </div>
                <div className="summary-row summary-total">
                  <dt>Total Harga</dt>
                  <dd>{formatRupiah(data.totalPrice)}</dd>
                </div>
              </dl>

              <button
                type="button"
                className="btn-primary btn-full"
                disabled={busy || checkingOut || hasUnavailableItem}
                onClick={handleCheckout}
              >
                {checkingOut ? 'Memproses Checkout...' : 'Checkout Sekarang'}
              </button>

              {hasUnavailableItem && (
                <p className="muted summary-hint">
                  Periksa ketersediaan stok atau hapus produk yang tidak tersedia.
                </p>
              )}
            </aside>
          </div>
        )}
      </AsyncView>

      <ConfirmModal
        open={confirmClear}
        title="Kosongkan Keranjang?"
        description="Semua item di keranjang Anda akan dihapus."
        confirmLabel="Ya, Kosongkan"
        danger
        busy={busy}
        onConfirm={handleClearCart}
        onCancel={() => setConfirmClear(false)}
      />
    </section>
  )
}
