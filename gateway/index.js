
import cors from 'cors'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import {
  createProxyMiddleware,
  fixRequestBody,
} from 'http-proxy-middleware'

import {
  authenticate,
  login,
  rejectUnauthenticated,
} from './auth.js'

import { authorize } from './policy.js'

// Konfigurasi port dan alamat masing-masing service.
const PORT = process.env.PORT ?? 8080

const PRODUCT_URL =
  process.env.PRODUCT_URL ?? 'http://localhost:3000'

const CART_URL =
  process.env.CART_URL ?? 'http://localhost:3001'

const REVIEW_URL =
  process.env.REVIEW_URL ?? 'http://localhost:3002'

const ORDER_URL =
  process.env.ORDER_URL ?? 'http://localhost:3003'

// Membuat aplikasi Express.
const app = express()

app.use(cors())

// Login dan profil ditangani langsung oleh Gateway,
// bukan diteruskan ke microservice.

// Membatasi percobaan login.
const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: Number(process.env.LOGIN_LIMIT ?? 10),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message: 'Terlalu banyak percobaan login, coba lagi sebentar lagi',
  },
})

// Endpoint login.
app.post(
  '/auth/login',
  loginLimiter,
  express.json(),
  login
)

// Endpoint untuk mengambil profil pengguna.
app.get('/auth/me', authenticate, (req, res) => {
  if (!req.user) {
    return rejectUnauthenticated(req, res)
  }

  res.json({
    message: 'Berhasil mengambil profil',
    data: req.user,
  })
})

// Semua request lainnya:
// 1. Membaca dan memverifikasi token.
// 2. Memeriksa aturan akses.
app.use(authenticate)
app.use(authorize)

// Meneruskan identitas pengguna ke microservice.
function forwardIdentity(proxyReq, req) {
  // Menghapus header identitas dari client.
  proxyReq.removeHeader('authorization')
  proxyReq.removeHeader('x-user-id')
  proxyReq.removeHeader('x-user-role')

  // Mengisi header berdasarkan identitas
  // yang sudah diverifikasi oleh Gateway.
  if (req.user) {
    proxyReq.setHeader(
      'X-User-Id',
      String(req.user.id)
    )

    proxyReq.setHeader(
      'X-User-Role',
      req.user.role
    )
  }

  // Mengirim ulang body jika sudah dibaca Gateway.
  fixRequestBody(proxyReq, req)
}

// Daftar alamat microservice.
const routes = {
  '/products': PRODUCT_URL,
  '/carts': CART_URL,
  '/reviews': REVIEW_URL,
  '/orders': ORDER_URL,
}

// Menghubungkan Gateway dengan masing-masing microservice.
for (const [path, target] of Object.entries(routes)) {
  app.use(
    createProxyMiddleware({
      target,
      changeOrigin: true,
      pathFilter: path,
      on: {
        proxyReq: forwardIdentity,
      },
    })
  )
}

// Menangani error pada Gateway.
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      message: 'Body request harus berupa JSON yang valid',
    })
  }

  console.error(error)

  res.status(500).json({
    message: 'Terjadi kesalahan di gateway',
  })
})

// Menjalankan API Gateway.
app.listen(PORT, (error) => {
  if (error) {
    console.error(
      `Gateway gagal berjalan: ${error.message}`
    )

    process.exit(1)
  }

  console.log(`Gateway di http://localhost:${PORT}`)
})
