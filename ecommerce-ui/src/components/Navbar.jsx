// src/components/Navbar.jsx
// Menu navigasi minimalist dengan dukungan drawer mobile.
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { IconBag, IconClose, IconMenu, IconPackage } from './Icons'

export default function Navbar() {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          <Link to="/" className="navbar-brand">
            NexTech
          </Link>

          <nav className="nav-links" aria-label="Navigasi utama">
            <NavLink to="/" end className="nav-link">
              Produk
            </NavLink>
            <NavLink to="/cart" className="nav-link">
              <IconBag size={16} />
              <span>Keranjang</span>
            </NavLink>
            <NavLink to="/orders" className="nav-link">
              <IconPackage size={16} />
              <span>Pesanan</span>
            </NavLink>
          </nav>
        </div>

        <div className="navbar-right">
          {user ? (
            <div className="user-menu">
              <span className="user-pill">
                {user.name}
                {user.role === 'admin' && <span className="role-tag">Admin</span>}
              </span>
              <button type="button" className="btn-ghost btn-sm" onClick={logout}>
                Keluar
              </button>
            </div>
          ) : (
            <NavLink to="/login" className="btn-primary btn-sm">
              Masuk
            </NavLink>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <IconClose /> : <IconMenu />}
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-drawer" role="region" aria-label="Menu mobile">
          <NavLink to="/" end className="mobile-nav-link" onClick={closeMenu}>
            Produk
          </NavLink>
          <NavLink to="/cart" className="mobile-nav-link" onClick={closeMenu}>
            Keranjang
          </NavLink>
          <NavLink to="/orders" className="mobile-nav-link" onClick={closeMenu}>
            Pesanan
          </NavLink>

          <div className="mobile-drawer-footer">
            {user ? (
              <>
                <span className="user-pill">
                  {user.name}
                  {user.role === 'admin' && <span className="role-tag">Admin</span>}
                </span>
                <button
                  type="button"
                  className="btn-ghost btn-full"
                  onClick={() => {
                    closeMenu()
                    logout()
                  }}
                >
                  Keluar
                </button>
              </>
            ) : (
              <NavLink to="/login" className="btn-primary btn-full" onClick={closeMenu}>
                Masuk
              </NavLink>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
