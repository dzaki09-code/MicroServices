// src/pages/OrderDetailPage.jsx
// Halaman detail pesanan: rincian item, status pembayaran, dan tombol bayar.

import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { getOrder, payOrder } from '../api/orderApi'
import AsyncView from '../components/AsyncView'
import ConfirmModal from '../components/ConfirmModal'
import { IconArrowLeft, IconCheck } from '../components/Icons'
import { useAsync } from '../hooks/useAsync'
import { describeError, formatDateTime, formatRupiah } from '../utils/format'

export default function OrderDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const justCreated = Boolean(location.state?.justCreated)

  const { loading, data, error, reload } = useAsync(() => getOrder(id), [id])

  const [confirmPay, setConfirmPay] = useState(false)
  const [paying, setPaying] = useState(false)
  const [actionError, setActionError] = useState(null)
  const [justPaid, setJustPaid] = useState(false)

  async function handlePay() {
    setPaying(true)
    setActionError(null)
    try {
      await payOrder(id)
      setConfirmPay(false)
      setJustPaid(true)
      reload()
    } catch (err) {
      setActionError(err)
      setConfirmPay(false)
    } finally {
      setPaying(false)
    }
  }

  return (
    <section className="page-section">
      <Link to="/orders" className="back-link">
        <IconArrowLeft />
        <span>Kembali ke daftar pesanan</span>
      </Link>

      {justCreated && !justPaid && (
        <div className="alert alert-success" role="status">
          <IconCheck />
          <span>Pesanan berhasil dibuat. Silakan selesaikan pembayaran di bawah.</span>
        </div>
      )}

      {justPaid && (
        <div className="alert alert-success" role="status">
          <IconCheck />
          <span>Pembayaran berhasil! Pesanan Anda telah berstatus Lunas.</span>
        </div>
      )}

      {actionError && (
        <p className="alert alert-error" role="alert">
          {describeError(actionError)}
        </p>
      )}

      <AsyncView loading={loading} error={error} onRetry={reload}>
        {data && (
          <div className="order-detail-layout">
            <div className="surface-card">
              <div className="order-detail-header">
                <div>
                  <span className="eyebrow">Detail Pesanan</span>
                  <h1>Pesanan #{data.id}</h1>
                  <p className="muted">Dibuat pada {formatDateTime(data.created_at)}</p>
                </div>

                <span
                  className={`status-badge ${
                    data.status === 'PAID' ? 'status-paid' : 'status-pending'
                  }`}
                >
                  {data.status === 'PAID' ? 'Lunas' : 'Menunggu Pembayaran'}
                </span>
              </div>

              <div className="table-wrap">
                <table className="minimal-table">
                  <thead>
                    <tr>
                      <th>Produk</th>
                      <th>Harga Satuan</th>
                      <th>Jumlah</th>
                      <th className="text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.items ?? []).map((item) => (
                      <tr key={item.id}>
                        <td>
                          <Link to={`/products/${item.product_id}`} className="item-link">
                            {item.product_name}
                          </Link>
                        </td>
                        <td>{formatRupiah(item.unit_price)}</td>
                        <td>{item.quantity}</td>
                        <td className="text-right">{formatRupiah(item.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <aside className="summary-card">
              <h2>Ringkasan Pembayaran</h2>
              <dl className="summary-list">
                <div className="summary-row">
                  <dt>Status Pesanan</dt>
                  <dd>{data.status}</dd>
                </div>
                <div className="summary-row">
                  <dt>Status Pembayaran</dt>
                  <dd>{data.payment_status === 'paid' ? 'Sudah dibayar' : 'Belum dibayar'}</dd>
                </div>
                <div className="summary-row">
                  <dt>Jumlah Item</dt>
                  <dd>
                    {(data.items ?? []).reduce((sum, item) => sum + item.quantity, 0)} unit
                  </dd>
                </div>
                <div className="summary-row summary-total">
                  <dt>Total Tagihan</dt>
                  <dd>{formatRupiah(data.total_amount)}</dd>
                </div>
              </dl>

              {data.status === 'PENDING' ? (
                <button
                  type="button"
                  className="btn-primary btn-full"
                  onClick={() => setConfirmPay(true)}
                >
                  Bayar Pesanan
                </button>
              ) : (
                <div className="paid-note">
                  <IconCheck />
                  <span>Pembayaran telah dikonfirmasi</span>
                </div>
              )}
            </aside>
          </div>
        )}
      </AsyncView>

      <ConfirmModal
        open={confirmPay}
        title={`Konfirmasi Pembayaran #${data?.id ?? id}`}
        description={
          data
            ? `Anda akan membayar sebesar ${formatRupiah(data.total_amount)} untuk pesanan ini.`
            : ''
        }
        confirmLabel="Bayar Sekarang"
        busy={paying}
        onConfirm={handlePay}
        onCancel={() => setConfirmPay(false)}
      />
    </section>
  )
}
