// src/App.jsx
// Kerangka aplikasi: navigasi, peta halaman (routes), dan footer.
import { Link, Route, Routes } from 'react-router-dom'
import AuthProvider from './auth/AuthProvider'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import RequireAuth from './components/RequireAuth'
import CartPage from './pages/CartPage'
import LoginPage from './pages/LoginPage'
import OrderDetailPage from './pages/OrderDetailPage'
import OrdersPage from './pages/OrdersPage'
import ProductDetailPage from './pages/ProductDetailPage'
import ProductListPage from './pages/ProductListPage'

export default function App() {
  return (
    <AuthProvider>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<ProductListPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/cart"
            element={
              <RequireAuth>
                <CartPage />
              </RequireAuth>
            }
          />
          <Route
            path="/orders"
            element={
              <RequireAuth>
                <OrdersPage />
              </RequireAuth>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <RequireAuth>
                <OrderDetailPage />
              </RequireAuth>
            }
          />
          <Route
            path="*"
            element={
              <div className="empty-state">
                <h2>Halaman tidak ditemukan</h2>
                <p className="muted">Alamat yang Anda tuju tidak tersedia.</p>
                <Link to="/" className="btn-primary">
                  Kembali ke Beranda
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
    </AuthProvider>
  )
}
