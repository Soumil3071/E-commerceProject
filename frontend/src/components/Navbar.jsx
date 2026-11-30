import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { useToast } from '../context/ToastContext'
import { initials } from '../format'
import SearchBar from './SearchBar'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { cart, wishlist } = useShop()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => setMenuOpen(false), [location.pathname])
  useEffect(() => {
    const close = (e) => { if (!menuRef.current?.contains(e.target)) setMenuOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const signOut = async () => {
    await logout()
    toast('Signed out')
    navigate('/')
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="logo">
          <span className="logo-mark">S</span>
          <span>ShopHub</span>
        </Link>

        <SearchBar />

        <nav className="nav-actions">
          <NavLink to="/products" className="nav-link hide-sm">Shop</NavLink>
          <NavLink to="/sell" className="nav-link hide-sm">Sell</NavLink>
          <NavLink to="/wishlist" className="icon-link" aria-label="Wishlist">
            <span className="icon">♡</span>
            {wishlist.length > 0 && <span className="count">{wishlist.length}</span>}
          </NavLink>
          <NavLink to="/cart" className="icon-link" aria-label={`Cart, ${cart.itemCount} items`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.5L22 7H6" /></svg>
            {cart.itemCount > 0 && <span className="count">{cart.itemCount}</span>}
          </NavLink>

          {user ? (
            <div className="menu" ref={menuRef}>
              <button className="avatar-btn" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-label="Account menu">
                <span className="avatar small">{initials(user.name)}</span>
              </button>
              {menuOpen && (
                <div className="menu-pop">
                  <div className="menu-head">
                    <strong>{user.name}</strong>
                    <small>{user.email}</small>
                  </div>
                  {user.role === 'ADMIN' && <Link to="/admin">🛠️ Admin portal</Link>}
                  <Link to="/account">My account</Link>
                  <Link to="/orders">My orders</Link>
                  <Link to="/wishlist">Wishlist</Link>
                  <Link to="/account/listings">My listings</Link>
                  <Link to="/sell">Sell an item</Link>
                  <button onClick={signOut}>Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  )
}
