import { Fragment, useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { api, toQuery } from '../api'
import { EmptyState, Pagination, Spinner, StatusBadge } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { categoryLabel, formatDate, formatDateTime, formatPrice, PAYMENT_LABELS } from '../format'

const NAV = [
  ['/admin', 'Dashboard', '📊'],
  ['/admin/orders', 'Orders', '📦'],
  ['/admin/products', 'Products', '🏷️'],
  ['/admin/users', 'Users', '👥'],
]

/** Sidebar layout for the admin pages (same look as the account pages). */
function AdminLayout({ title, actions, children }) {
  return (
    <div className="container account">
      <aside className="account-nav">
        <div className="account-user">
          <div className="avatar admin-mark">🛠️</div>
          <div>
            <strong>Admin portal</strong>
            <small>Manage the marketplace</small>
          </div>
        </div>
        <nav>
          {NAV.map(([to, label, icon]) => (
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

// ---------------------------------------------------------------- Dashboard

export function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/admin/stats').then(setStats).catch((e) => setError(e.message))
  }, [])

  return (
    <AdminLayout title="Dashboard">
      {error && <div className="alert alert-error">{error}</div>}
      {!stats && !error && <Spinner />}
      {stats && (
        <>
          <div className="stats">
            <Link to="/admin/users" className="card stat"><strong>{stats.users}</strong><span>Users</span></Link>
            <Link to="/admin/products" className="card stat"><strong>{stats.products}</strong><span>Active products</span></Link>
            <Link to="/admin/orders" className="card stat"><strong>{stats.orders}</strong><span>Orders</span></Link>
            <div className="card stat"><strong>{formatPrice(stats.revenue)}</strong><span>Revenue (not cancelled)</span></div>
          </div>

          <div className="card">
            <h3>Orders by status</h3>
            <div className="status-counts">
              {Object.entries(stats.ordersByStatus).map(([status, count]) => (
                <Link key={status} to={`/admin/orders?status=${status}`} className="status-count">
                  <StatusBadge status={status} />
                  <strong>{count}</strong>
                </Link>
              ))}
            </div>
          </div>

          <div className="card">
            <h3>Recent orders</h3>
            {stats.recentOrders.length === 0
              ? <p className="muted">No orders yet.</p>
              : <OrderTable rows={stats.recentOrders} />}
          </div>
        </>
      )}
    </AdminLayout>
  )
}

// ---------------------------------------------------------------- Orders

const STATUS_FILTERS = ['', 'PLACED', 'SHIPPED', 'DELIVERED', 'CANCELLED']

export function AdminOrders() {
  const initial = new URLSearchParams(window.location.search).get('status') || ''
  const [status, setStatus] = useState(initial)
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setRows(null)
    setError('')
    api(`/admin/orders${toQuery({ status })}`).then(setRows).catch((e) => setError(e.message))
  }, [status])

  const replaceRow = (updated) =>
    setRows((rs) => rs.map((r) => (r.order.id === updated.order.id ? updated : r)))

  return (
    <AdminLayout title="All orders">
      <div className="toolbar">
        <label className="sort">
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUS_FILTERS.map((s) => <option key={s} value={s}>{s ? s.charAt(0) + s.slice(1).toLowerCase() : 'All'}</option>)}
          </select>
        </label>
        {rows && <span className="muted small">{rows.length} order{rows.length === 1 ? '' : 's'}</span>}
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {!rows && !error && <Spinner />}
      {rows?.length === 0 && <EmptyState icon="📦" title="No orders" text="No orders match this filter." />}
      {rows?.length > 0 && <div className="card flush"><OrderTable rows={rows} onChange={replaceRow} /></div>}
    </AdminLayout>
  )
}

/** Orders table. With onChange it also shows the status buttons. */
function OrderTable({ rows, onChange }) {
  const toast = useToast()
  const [open, setOpen] = useState(null)
  const [busy, setBusy] = useState(null)

  const setStatus = async (id, status) => {
    if (status === 'CANCELLED' && !window.confirm(`Cancel order #${id}? Its items go back into stock.`)) return
    setBusy(id)
    try {
      onChange(await api(`/admin/orders/${id}/status`, { method: 'PUT', body: { status } }))
      toast(`Order #${id} is now ${status.toLowerCase()}`)
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Order</th><th>Customer</th><th className="num">Items</th><th className="num">Total</th>
            <th>Status</th>{onChange && <th className="num">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ order: o, customerName, customerEmail }) => (
            <Fragment key={o.id}>
              <tr>
                <td>
                  <button className="link-btn" onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id}>
                    #{o.id} {open === o.id ? '▾' : '▸'}
                  </button>
                  <span className="cell-sub">{formatDateTime(o.createdAt)}</span>
                </td>
                <td>{customerName}<span className="cell-sub">{customerEmail}</span></td>
                <td className="num">{o.itemCount}</td>
                <td className="num"><strong>{formatPrice(o.total)}</strong></td>
                <td><StatusBadge status={o.status} /></td>
                {onChange && (
                  <td>
                    <div className="row-actions">
                      {o.status === 'PLACED' && <>
                        <button className="btn btn-primary btn-sm" disabled={busy === o.id} onClick={() => setStatus(o.id, 'SHIPPED')}>Mark shipped</button>
                        <button className="btn btn-outline danger btn-sm" disabled={busy === o.id} onClick={() => setStatus(o.id, 'CANCELLED')}>Cancel</button>
                      </>}
                      {o.status === 'SHIPPED' && (
                        <button className="btn btn-primary btn-sm" disabled={busy === o.id} onClick={() => setStatus(o.id, 'DELIVERED')}>Mark delivered</button>
                      )}
                      {(o.status === 'DELIVERED' || o.status === 'CANCELLED') && <span className="muted small">—</span>}
                    </div>
                  </td>
                )}
              </tr>
              {open === o.id && (
                <tr className="details">
                  <td colSpan={onChange ? 6 : 5}>
                    <div className="order-details">
                      <ul>
                        {o.items.map((i) => (
                          <li key={i.productId}>
                            <img src={i.thumbnail} alt="" className="thumb" />
                            <Link to={`/products/${i.productId}`}>{i.productName}</Link>
                            <span className="muted"> × {i.quantity} @ {formatPrice(i.unitPrice)}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="small">
                        <strong>Ship to:</strong> {o.shipName}, {o.shipAddress}, {o.shipCity}, {o.shipState} {o.shipZip} · 📞 {o.shipPhone}<br />
                        <strong>Payment:</strong> {PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod} ·{' '}
                        <strong>Subtotal</strong> {formatPrice(o.subtotal)} + <strong>shipping</strong> {formatPrice(o.shippingFee)}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ---------------------------------------------------------------- Products

export function AdminProducts() {
  const toast = useToast()
  const [text, setText] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(0)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    setError('')
    api(`/products${toQuery({ q, page, size: 20, sort: 'newest' })}`).then(setData).catch((e) => setError(e.message))
  }, [q, page, reload])

  const search = (e) => {
    e.preventDefault()
    setPage(0)
    setQ(text.trim())
  }

  const remove = async (p) => {
    if (!window.confirm(`Remove “${p.name}” from the store? Past orders keep their copy.`)) return
    try {
      await api(`/admin/products/${p.id}`, { method: 'DELETE' })
      toast('Product removed')
      setReload((n) => n + 1)
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  return (
    <AdminLayout title="All products">
      <form className="toolbar" onSubmit={search}>
        <input type="search" placeholder="Search by name, brand or category" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-primary">Search</button>
        {data && <span className="muted small">{data.totalElements} product{data.totalElements === 1 ? '' : 's'}</span>}
      </form>
      {error && <div className="alert alert-error">{error}</div>}
      {!data && !error && <Spinner />}
      {data?.content.length === 0 && <EmptyState icon="🏷️" title="No products" text="Nothing matches your search." />}
      {data?.content.length > 0 && (
        <div className="card flush">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th></th><th>Product</th><th>Category</th><th className="num">Price</th><th className="num">Stock</th><th className="num">Rating</th><th className="num"></th></tr>
              </thead>
              <tbody>
                {data.content.map((p) => (
                  <tr key={p.id}>
                    <td><img src={p.thumbnail} alt="" className="thumb" /></td>
                    <td><Link to={`/products/${p.id}`}>{p.name}</Link><span className="cell-sub">#{p.id} · {p.brand}</span></td>
                    <td>{categoryLabel(p.category)}</td>
                    <td className="num">{formatPrice(p.finalPrice)}</td>
                    <td className={`num ${p.stock === 0 ? 'danger' : ''}`}>{p.stock}</td>
                    <td className="num">{Number(p.rating).toFixed(1)} ★</td>
                    <td className="num"><button className="btn btn-outline danger btn-sm" onClick={() => remove(p)}>Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
    </AdminLayout>
  )
}

// ---------------------------------------------------------------- Users

export function AdminUsers() {
  const { user: me } = useAuth()
  const toast = useToast()
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/admin/users').then(setRows).catch((e) => setError(e.message))
  }, [])

  const toggle = async (u) => {
    const blocked = !u.blocked
    if (blocked && !window.confirm(`Block ${u.name}? They will be signed out and can’t sign in again.`)) return
    try {
      const updated = await api(`/admin/users/${u.id}/blocked`, { method: 'PUT', body: { blocked } })
      setRows((rs) => rs.map((r) => (r.id === updated.id ? updated : r)))
      toast(blocked ? `${u.name} is blocked` : `${u.name} is unblocked`)
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  return (
    <AdminLayout title="Users">
      {error && <div className="alert alert-error">{error}</div>}
      {!rows && !error && <Spinner />}
      {rows && (
        <div className="card flush">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Name</th><th>Role</th><th className="num">Orders</th><th>Joined</th><th>Status</th><th className="num"></th></tr>
              </thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}{u.id === me.id && <span className="muted"> (you)</span>}<span className="cell-sub">{u.email}</span></td>
                    <td><span className={`badge ${u.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`}>{u.role.toLowerCase()}</span></td>
                    <td className="num">{u.orderCount}</td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td><span className={`badge ${u.blocked ? 'badge-blocked' : 'badge-active'}`}>{u.blocked ? 'Blocked' : 'Active'}</span></td>
                    <td className="num">
                      {u.role !== 'ADMIN' && (
                        <button className={`btn btn-sm ${u.blocked ? 'btn-outline' : 'btn-outline danger'}`} onClick={() => toggle(u)}>
                          {u.blocked ? 'Unblock' : 'Block'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
