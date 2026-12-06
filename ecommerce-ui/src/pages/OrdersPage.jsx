// src/pages/OrdersPage.jsx
// Halaman riwayat pesanan: filter PENDING / PAID, bayar pesanan, dan mode admin.

import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllOrders, getUserOrders, payOrder } from '../api/orderApi'
import { useAuth } from '../auth/AuthContext'
import AsyncView from '../components/AsyncView'
import ConfirmModal from '../components/ConfirmModal'
import { IconCheck, IconPackage } from '../components/Icons'
import { useAsync } from '../hooks/useAsync'
import { describeError, formatDateTime, formatRupiah } from '../utils/format'

const STATUS_TABS = [
  { value: '', label: 'Semua' },
  { value: 'PENDING', label: 'Menunggu Pembayaran' },
  { value: 'PAID', label: 'Lunas' },
]

export default function OrdersPage() {
  const { user } = useAuth()
  const isAdmin = user.role === 'admin'

  const [scope, setScope] = useState('mine') // 'mine' | 'all'
  const [statusFilter, setStatusFilter] = useState('')
  const [actionError, setActionError] = useState(null)
  const [payTarget, setPayTarget] = useState(null)
  const [paying, setPaying] = useState(false)
  const [paidBanner, setPaidBanner] = useState(null)

  const fetchOrders = useCallback(async () => {
    if (isAdmin && scope === 'all') {
      const orders = await getAllOrders()
      return statusFilter
        ? orders.filter((order) => order.status === statusFilter)
        : orders
    }
    return getUserOrders(user.id, statusFilter)
  }, [isAdmin, scope, statusFilter, user.id])

  const { loading, data, error, reload } = useAsync(fetchOrders, [
    isAdmin,
    scope,
    statusFilter,
    user.id,
  ])

  async function handleConfirmPay() {
    if (!payTarget) return
    setPaying(true)
    setActionError(null)
    try {
      const updated = await payOrder(payTarget.id)
      setPayTarget(null)
      setPaidBanner(`Pesanan #${updated.id} berhasil dibayar.`)
      reload()
    } catch (err) {
      setActionError(err)
      setPayTarget(null)
    } finally {
      setPaying(false)
    }
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <span className="eyebrow">Riwayat Transaksi</span>
          <h1>Pesanan</h1>
        </div>

        {isAdmin && (
          <div className="segmented-control" role="tablist" aria-label="Cakupan pesanan">
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'mine'}
              className={scope === 'mine' ? 'is-active' : ''}
              onClick={() => setScope('mine')}
            >
              Pesanan Saya
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'all'}
              className={scope === 'all' ? 'is-active' : ''}
              onClick={() => setScope('all')}
            >
              Semua Pesanan
            </button>
          </div>
        )}
      </div>

      <div className="filter-pills" role="group" aria-label="Filter status pesanan">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value || 'ALL'}
            type="button"
            className={`pill-btn ${statusFilter === tab.value ? 'is-active' : ''}`}
            onClick={() => {
              setStatusFilter(tab.value)
              setPaidBanner(null)
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {paidBanner && (
        <div className="alert alert-success" role="status">
          <IconCheck />
          <span>{paidBanner}</span>
        </div>
      )}

      {actionError && (
        <p className="alert alert-error" role="alert">
          {describeError(actionError)}
        </p>
      )}

      <AsyncView loading={loading} error={error} onRetry={reload}>
        {data && data.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">
              <IconPackage size={28} />
            </div>
            <h2>Belum ada pesanan</h2>
            <p className="muted">
              {statusFilter
                ? `Tidak ada pesanan dengan status ${statusFilter}.`
                : 'Pesanan yang Anda checkout dari keranjang akan muncul di sini.'}
            </p>
            <Link to="/" className="btn-primary">
              Jelajahi Produk
            </Link>
          </div>
        )}

        {data && data.length > 0 && (
          <div className="order-list">
            {data.map((order) => {
              const items = order.items ?? []
              const previewNames = items
                .slice(0, 2)
                .map((item) => `${item.product_name} ×${item.quantity}`)
                .join(', ')
              const extraCount = items.length > 2 ? ` +${items.length - 2} lainnya` : ''
              const isPaid = order.status === 'PAID'

              return (
                <article key={order.id} className="order-card">
                  <div className="order-card-top">
                    <div className="order-meta">
                      <span className="order-id">Pesanan #{order.id}</span>
                      <span className="muted">
                        {formatDateTime(order.created_at)}
                        {isAdmin && scope === 'all' && ` · User #${order.user_id}`}
                      </span>
                    </div>

                    <span className={`status-badge ${isPaid ? 'status-paid' : 'status-pending'}`}>
                      {isPaid ? 'Lunas' : 'Menunggu Pembayaran'}
                    </span>
                  </div>

                  <div className="order-card-body">
                    <p className="order-items-preview">
                      {items.length > 0
                        ? `${previewNames}${extraCount}`
                        : 'Tidak ada rincian item'}
                    </p>
                    <p className="order-total">{formatRupiah(order.total_amount)}</p>
                  </div>

                  <div className="order-card-actions">
                    <Link to={`/orders/${order.id}`} className="btn-ghost btn-sm">
                      Lihat Detail
                    </Link>

                    {order.status === 'PENDING' && (
                      <button
                        type="button"
                        className="btn-primary btn-sm"
                        onClick={() => setPayTarget(order)}
                      >
                        Bayar Sekarang
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </AsyncView>

      <ConfirmModal
        open={Boolean(payTarget)}
        title={`Bayar Pesanan #${payTarget?.id ?? ''}?`}
        description={
          payTarget
            ? `Total tagihan sebesar ${formatRupiah(payTarget.total_amount)} akan ditandai sebagai lunas.`
            : ''
        }
        confirmLabel="Konfirmasi Pembayaran"
        busy={paying}
        onConfirm={handleConfirmPay}
        onCancel={() => setPayTarget(null)}
      />
    </section>
  )
}
