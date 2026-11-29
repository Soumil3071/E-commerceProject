import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { Spinner } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { useToast } from '../context/ToastContext'
import { formatPrice, PAYMENT_LABELS } from '../format'
import { OrderSummary } from './Cart'

export default function Checkout() {
  const { user } = useAuth()
  const { cart, cartReady, refreshCart } = useShop()
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    shipName: user.name || '',
    shipPhone: user.phone || '',
    shipAddress: user.address || '',
    shipCity: user.city || '',
    shipState: user.state || '',
    shipZip: user.zip || '',
    paymentMethod: 'CARD',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!cartReady) return <Spinner />
  if (cart.items.length === 0 && !busy) return <Navigate to="/cart" replace />

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const placeOrder = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const order = await api('/orders', { method: 'POST', body: form })
      await refreshCart()
      toast('Order placed successfully!')
      navigate(`/orders/${order.id}`, { replace: true, state: { justPlaced: true } })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="container">
      <div className="page-head"><h1>Checkout</h1></div>
      <form className="two-col" onSubmit={placeOrder}>
        <div className="stack">
          {error && <div className="alert alert-error">{error}</div>}
          <section className="card form-card">
            <h3><span className="step">1</span> Shipping address</h3>
            <div className="form">
              <div className="form-row">
                <label className="field"><span>Full name</span><input value={form.shipName} onChange={set('shipName')} required maxLength={80} /></label>
                <label className="field"><span>Phone</span><input type="tel" value={form.shipPhone} onChange={set('shipPhone')} required maxLength={20} /></label>
              </div>
              <label className="field"><span>Street address</span><input value={form.shipAddress} onChange={set('shipAddress')} required maxLength={200} /></label>
              <div className="form-row three">
                <label className="field"><span>City</span><input value={form.shipCity} onChange={set('shipCity')} required maxLength={80} /></label>
                <label className="field"><span>State</span><input value={form.shipState} onChange={set('shipState')} required maxLength={80} /></label>
                <label className="field"><span>PIN / ZIP</span><input value={form.shipZip} onChange={set('shipZip')} required maxLength={12} /></label>
              </div>
            </div>
          </section>

          <section className="card form-card">
            <h3><span className="step">2</span> Payment method</h3>
            <div className="pay-options">
              {Object.entries(PAYMENT_LABELS).map(([value, label]) => (
                <label key={value} className={`pay-option ${form.paymentMethod === value ? 'on' : ''}`}>
                  <input type="radio" name="pay" value={value} checked={form.paymentMethod === value} onChange={set('paymentMethod')} />
                  <span className="pay-icon">{value === 'CARD' ? '💳' : value === 'UPI' ? '📱' : '💵'}</span>
                  {label}
                </label>
              ))}
            </div>
            <p className="muted small">This is a demo store — no real payment is taken.</p>
          </section>

          <section className="card form-card">
            <h3><span className="step">3</span> Review items</h3>
            <ul className="review-items">
              {cart.items.map((i) => (
                <li key={i.productId}>
                  <img src={i.thumbnail} alt="" />
                  <span>{i.name} <span className="muted">× {i.quantity}</span></span>
                  <strong>{formatPrice(i.lineTotal)}</strong>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <OrderSummary cart={cart}>
          <button className="btn btn-accent btn-lg btn-block" disabled={busy}>
            {busy ? 'Placing order…' : `Place order · ${formatPrice(cart.total)}`}
          </button>
        </OrderSummary>
      </form>
    </div>
  )
}
