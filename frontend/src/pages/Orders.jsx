import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { api } from '../api'
import { AccountLayout, EmptyState, Spinner, StatusBadge } from '../components/ui'
import { useToast } from '../context/ToastContext'
import { formatDate, formatDateTime, formatPrice, PAYMENT_LABELS } from '../format'

export function Orders() {
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/orders').then(setOrders).catch((e) => setError(e.message))
  }, [])

  return (
    <AccountLayout title="My orders">
      {error && <div className="alert alert-error">{error}</div>}
      {!orders && !error && <Spinner />}
      {orders?.length === 0 && (
        <EmptyState icon="📦" title="No orders yet" text="When you place an order it will show up here."
          action={<Link to="/products" className="btn btn-primary">Start shopping</Link>} />
      )}
      <div className="stack">
        {orders?.map((o) => (
          <Link key={o.id} to={`/orders/${o.id}`} className="card order-card">
            <div className="order-card-head">
              <div>
                <strong>Order #{o.id}</strong>
                <span className="muted"> · {formatDate(o.createdAt)}</span>
              </div>
              <StatusBadge status={o.status} />
            </div>
            <div className="order-card-body">
              <div className="order-thumbs">
                {o.items.slice(0, 4).map((i) => <img key={i.productId} src={i.thumbnail} alt={i.productName} />)}
                {o.items.length > 4 && <span className="more">+{o.items.length - 4}</span>}
              </div>
              <div className="order-card-meta">
                <span className="muted">{o.itemCount} item{o.itemCount === 1 ? '' : 's'}</span>
                <strong>{formatPrice(o.total)}</strong>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </AccountLayout>
  )
}

const STEPS = ['PLACED', 'SHIPPED', 'DELIVERED']

export function OrderDetail() {
  const { id } = useParams()
  const location = useLocation()
  const toast = useToast()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api(`/orders/${id}`).then(setOrder).catch((e) => setError(e.message))
  }, [id])

  const cancel = async () => {
    if (!window.confirm('Cancel this order? Items will be returned to stock.')) return
    setBusy(true)
    try {
      setOrder(await api(`/orders/${id}/cancel`, { method: 'POST' }))
      toast('Order cancelled')
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  if (error) return <AccountLayout title="Order"><div className="alert alert-error">{error}</div></AccountLayout>
  if (!order) return <AccountLayout title="Order"><Spinner /></AccountLayout>

  const stepIndex = STEPS.indexOf(order.status)

  return (
    <AccountLayout
      title={`Order #${order.id}`}
      actions={order.status === 'PLACED' && (
        <button className="btn btn-outline danger" onClick={cancel} disabled={busy}>Cancel order</button>
      )}
    >
      {location.state?.justPlaced && (
        <div className="alert alert-success big">
          🎉 <div><strong>Thank you! Your order has been placed.</strong><br />We’ll keep you updated as it ships.</div>
        </div>
      )}

      <div className="card">
        <div className="order-meta">
          <span>Placed {formatDateTime(order.createdAt)}</span>
          <StatusBadge status={order.status} />
        </div>
        {order.status === 'CANCELLED' ? (
          <p className="alert alert-error">This order was cancelled.</p>
        ) : (
          <ol className="tracker">
            {STEPS.map((s, i) => (
              <li key={s} className={i <= stepIndex ? 'done' : ''}>
                <span className="dot">{i <= stepIndex ? '✓' : i + 1}</span>
                <span>{s.charAt(0) + s.slice(1).toLowerCase()}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="two-col narrow">
        <div className="card">
          <h3>Items</h3>
          <ul className="review-items">
            {order.items.map((i) => (
              <li key={i.productId}>
                <img src={i.thumbnail} alt="" />
                <span>
                  <Link to={`/products/${i.productId}`}>{i.productName}</Link>
                  <span className="muted"> × {i.quantity} @ {formatPrice(i.unitPrice)}</span>
                </span>
                <strong>{formatPrice(i.lineTotal)}</strong>
              </li>
            ))}
          </ul>
        </div>
        <div className="stack">
          <div className="card">
            <h3>Shipping to</h3>
            <p className="address">
              <strong>{order.shipName}</strong><br />
              {order.shipAddress}<br />
              {order.shipCity}, {order.shipState} {order.shipZip}<br />
              📞 {order.shipPhone}
            </p>
          </div>
          <div className="card summary flat">
            <h3>Payment</h3>
            <p className="muted">{PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}</p>
            <dl>
              <div><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
              <div><dt>Shipping</dt><dd>{Number(order.shippingFee) === 0 ? 'FREE' : formatPrice(order.shippingFee)}</dd></div>
              <div className="total"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </AccountLayout>
  )
}
