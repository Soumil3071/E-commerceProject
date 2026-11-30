import { Link, Navigate, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { initials } from '../format'

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="spinner-wrap" role="status">
      <div className="spinner" />
      <span>{label}</span>
    </div>
  )
}

export function Stars({ value = 0, count, size = 'sm' }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100))
  return (
    <span className={`stars stars-${size}`} title={`${value} out of 5`}>
      <span className="stars-track" aria-hidden="true">
        ★★★★★
        <span className="stars-fill" style={{ width: `${pct}%` }}>★★★★★</span>
      </span>
      <span className="stars-value">{Number(value).toFixed(1)}</span>
      {count !== undefined && <span className="stars-count">({count})</span>}
    </span>
  )
}

export function QtyStepper({ value, max, onChange, disabled }) {
  return (
    <div className="qty">
      <button type="button" onClick={() => onChange(value - 1)} disabled={disabled || value <= 1} aria-label="Decrease">−</button>
      <span aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} disabled={disabled || value >= max} aria-label="Increase">+</button>
    </div>
  )
}

export function EmptyState({ icon = '🛍️', title, text, action }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {action}
    </div>
  )
}

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  const pages = []
  const start = Math.max(0, Math.min(page - 2, totalPages - 5))
  for (let i = start; i < Math.min(totalPages, start + 5); i++) pages.push(i)
  return (
    <nav className="pagination" aria-label="Pagination">
      <button onClick={() => onChange(page - 1)} disabled={page === 0}>‹ Prev</button>
      {pages.map((p) => (
        <button key={p} className={p === page ? 'active' : ''} onClick={() => onChange(p)}>{p + 1}</button>
      ))}
      <button onClick={() => onChange(page + 1)} disabled={page >= totalPages - 1}>Next ›</button>
    </nav>
  )
}

export function StatusBadge({ status }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{status.charAt(0) + status.slice(1).toLowerCase()}</span>
}

/** Sends signed-out visitors to the sign-in page and back here afterwards. */
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return children
}

/**
 * Like ProtectedRoute, but the user must also be an admin.
 * This only hides the pages. The real check is on the server (AdminController.requireAdmin).
 */
export function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (user.role !== 'ADMIN') {
    return (
      <div className="container">
        <EmptyState icon="🔒" title="Admins only" text="Your account doesn’t have access to the admin portal."
          action={<Link to="/" className="btn btn-primary">Go home</Link>} />
      </div>
    )
  }
  return children
}

export function AccountLayout({ title, actions, children }) {
  const { user } = useAuth()
  const links = [
    ['/account', 'Profile', '👤'],
    ['/orders', 'My orders', '📦'],
    ['/wishlist', 'Wishlist', '♡'],
    ['/account/listings', 'My listings', '🏷️'],
    ['/account/security', 'Password', '🔒'],
  ]
  return (
    <div className="container account">
      <aside className="account-nav">
        <div className="account-user">
          <div className="avatar">{initials(user?.name)}</div>
          <div>
            <strong>{user?.name}</strong>
            <small>{user?.email}</small>
          </div>
        </div>
        <nav>
          {links.map(([to, label, icon]) => (
            <NavLink key={to} to={to} end>
              <span aria-hidden="true">{icon}</span> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <section className="account-main">
        <div className="page-head">
          <h1>{title}</h1>
          {actions}
        </div>
        {children}
      </section>
    </div>
  )
}

export function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {items.map(([label, to], i) => (
        <span key={i}>
          {to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}
          {i < items.length - 1 && <span className="sep">/</span>}
        </span>
      ))}
    </nav>
  )
}
