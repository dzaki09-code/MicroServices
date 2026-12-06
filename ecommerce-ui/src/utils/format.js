// src/utils/format.js

// Fungsi pembantu untuk menampilkan data.

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

// Harga dari product-service berbentuk teks ("450000.00"),
// jadi diubah ke angka dulu.
export const formatRupiah = (value) => {
  const num = Number(value)
  return rupiah.format(Number.isFinite(num) ? num : 0)
}

export function formatDateTime(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Mengubah ApiError menjadi teks yang bisa ditampilkan ke pengguna.
export function describeError(error) {
  const details = error.errors
    ? Object.values(error.errors).flat()
    : []

  return details.length
    ? `${error.message}: ${details.join(', ')}`
    : error.message
}