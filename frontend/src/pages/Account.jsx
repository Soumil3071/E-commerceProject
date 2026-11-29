import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { ProductGrid } from '../components/ProductCard'
import { AccountLayout, EmptyState, Spinner } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { useToast } from '../context/ToastContext'
import { categoryLabel, formatDate, formatPrice } from '../format'

export function Profile() {
  const { user, setUser } = useAuth()
  const { cart, wishlist } = useShop()
  const toast = useToast()
  const [orderCount, setOrderCount] = useState(null)
  const [form, setForm] = useState({
    name: user.name || '', phone: user.phone || '', address: user.address || '',
    city: user.city || '', state: user.state || '', zip: user.zip || '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api('/orders').then((o) => setOrderCount(o.length)).catch(() => {})
  }, [])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const save = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      setUser(await api('/account', { method: 'PUT', body: form }))
      toast('Profile updated')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AccountLayout title="My account">
      <div className="stats">
        <Link to="/orders" className="card stat"><strong>{orderCount ?? '–'}</strong><span>Orders</span></Link>
        <Link to="/wishlist" className="card stat"><strong>{wishlist.length}</strong><span>Wishlist</span></Link>
        <Link to="/cart" className="card stat"><strong>{cart.itemCount}</strong><span>In cart</span></Link>
        <div className="card stat"><strong>{formatDate(user.createdAt)}</strong><span>Member since</span></div>
      </div>

      <form className="card form-card" onSubmit={save}>
        <h3>Personal details</h3>
        <div className="form">
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-row">
            <label className="field"><span>Full name</span><input value={form.name} onChange={set('name')} required maxLength={80} /></label>
            <label className="field"><span>Email</span><input value={user.email} disabled /></label>
          </div>
          <label className="field"><span>Phone</span><input type="tel" value={form.phone} onChange={set('phone')} maxLength={20} /></label>
          <h4 className="form-sub">Default shipping address</h4>
          <label className="field"><span>Street address</span><input value={form.address} onChange={set('address')} maxLength={200} /></label>
          <div className="form-row three">
            <label className="field"><span>City</span><input value={form.city} onChange={set('city')} maxLength={80} /></label>
            <label className="field"><span>State</span><input value={form.state} onChange={set('state')} maxLength={80} /></label>
            <label className="field"><span>PIN / ZIP</span><input value={form.zip} onChange={set('zip')} maxLength={12} /></label>
          </div>
          <div><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></div>
        </div>
      </form>
    </AccountLayout>
  )
}

export function Security() {
  const toast = useToast()
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const save = async (e) => {
    e.preventDefault()
    setError('')
    if (form.newPassword !== form.confirm) return setError('New passwords do not match')
    setBusy(true)
    try {
      await api('/account/password', { method: 'PUT', body: { currentPassword: form.currentPassword, newPassword: form.newPassword } })
      setForm({ currentPassword: '', newPassword: '', confirm: '' })
      toast('Password changed')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AccountLayout title="Change password">
      <form className="card form-card narrow-form" onSubmit={save}>
        <div className="form">
          {error && <div className="alert alert-error">{error}</div>}
          <label className="field"><span>Current password</span><input type="password" value={form.currentPassword} onChange={set('currentPassword')} required autoComplete="current-password" /></label>
          <label className="field"><span>New password</span><input type="password" value={form.newPassword} onChange={set('newPassword')} required minLength={6} autoComplete="new-password" /></label>
          <label className="field"><span>Confirm new password</span><input type="password" value={form.confirm} onChange={set('confirm')} required autoComplete="new-password" /></label>
          <div><button className="btn btn-primary" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button></div>
        </div>
      </form>
    </AccountLayout>
  )
}

export function Wishlist() {
  const { wishlist } = useShop()
  return (
    <AccountLayout title="Wishlist">
      {wishlist.length === 0 ? (
        <EmptyState icon="♡" title="Your wishlist is empty" text="Tap the heart on any product to save it for later."
          action={<Link to="/products" className="btn btn-primary">Discover products</Link>} />
      ) : (
        <ProductGrid products={wishlist} />
      )}
    </AccountLayout>
  )
}

export function MyListings() {
  const toast = useToast()
  const [items, setItems] = useState(null)

  useEffect(() => {
    api('/products/mine').then(setItems).catch((e) => toast(e.message, 'error'))
  }, [toast])

  const remove = async (p) => {
    if (!window.confirm(`Remove “${p.name}” from the marketplace?`)) return
    try {
      await api(`/products/${p.id}`, { method: 'DELETE' })
      setItems((list) => list.filter((x) => x.id !== p.id))
      toast('Listing removed')
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  return (
    <AccountLayout title="My listings" actions={<Link to="/sell" className="btn btn-primary">+ New listing</Link>}>
      {!items && <Spinner />}
      {items?.length === 0 && (
        <EmptyState icon="🏷️" title="You haven’t listed anything yet" text="Sell something you no longer need — it’s free."
          action={<Link to="/sell" className="btn btn-primary">Create a listing</Link>} />
      )}
      {items?.length > 0 && (
        <div className="card listings-table">
          {items.map((p) => (
            <div key={p.id} className="listing-row">
              <img src={p.thumbnail} alt="" />
              <div className="listing-row-info">
                <Link to={`/products/${p.id}`}><strong>{p.name}</strong></Link>
                <span className="muted">{categoryLabel(p.category)} · {p.stock} in stock</span>
              </div>
              <strong>{formatPrice(p.finalPrice)}</strong>
              <div className="listing-row-actions">
                <Link to={`/sell/${p.id}`} className="btn btn-outline btn-sm">Edit</Link>
                <button className="btn btn-outline btn-sm danger" onClick={() => remove(p)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AccountLayout>
  )
}
