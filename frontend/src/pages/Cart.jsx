import { Link, useNavigate } from 'react-router-dom'
import { EmptyState, QtyStepper, Spinner } from '../components/ui'
import { useShop } from '../context/ShopContext'
import { formatPrice, FREE_SHIPPING_THRESHOLD } from '../format'

export function OrderSummary({ cart, children }) {
  const remaining = FREE_SHIPPING_THRESHOLD - Number(cart.subtotal)
  return (
    <aside className="card summary">
      <h3>Order summary</h3>
      <dl>
        <div><dt>Items ({cart.itemCount})</dt><dd>{formatPrice(cart.subtotal)}</dd></div>
        <div><dt>Shipping</dt><dd>{Number(cart.shippingFee) === 0 ? <span className="free">FREE</span> : formatPrice(cart.shippingFee)}</dd></div>
        <div className="total"><dt>Total</dt><dd>{formatPrice(cart.total)}</dd></div>
      </dl>
      {remaining > 0 && cart.itemCount > 0 && (
        <div className="ship-progress">
          <div className="bar"><span style={{ width: `${(Number(cart.subtotal) / FREE_SHIPPING_THRESHOLD) * 100}%` }} /></div>
          <small>Add {formatPrice(remaining)} more for <strong>free shipping</strong></small>
        </div>
      )}
      {children}
    </aside>
  )
}

export default function Cart() {
  const { cart, cartReady, updateQuantity, removeFromCart } = useShop()
  const navigate = useNavigate()

  if (!cartReady) return <Spinner />
  if (cart.items.length === 0) {
    return (
      <div className="container">
        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          text="Looks like you haven’t added anything yet."
          action={<Link to="/products" className="btn btn-primary">Start shopping</Link>}
        />
      </div>
    )
  }

  return (
    <div className="container">
      <div className="page-head"><h1>Shopping cart</h1></div>
      <div className="two-col">
        <div className="card cart-list">
          {cart.items.map((item) => (
            <div key={item.productId} className="cart-item">
              <Link to={`/products/${item.productId}`} className="thumb"><img src={item.thumbnail} alt="" /></Link>
              <div className="cart-item-info">
                <Link to={`/products/${item.productId}`} className="cart-item-name">{item.name}</Link>
                <span className="muted">{formatPrice(item.unitPrice)} each</span>
                {item.stock < 10 && <span className="stock low">Only {item.stock} left</span>}
                <div className="cart-item-actions">
                  <QtyStepper value={item.quantity} max={item.stock} onChange={(q) => updateQuantity(item.productId, q)} />
                  <button className="link-btn danger" onClick={() => removeFromCart(item.productId)}>Remove</button>
                </div>
              </div>
              <strong className="cart-item-total">{formatPrice(item.lineTotal)}</strong>
            </div>
          ))}
        </div>
        <OrderSummary cart={cart}>
          <button className="btn btn-accent btn-lg btn-block" onClick={() => navigate('/checkout')}>Proceed to checkout</button>
          <Link to="/products" className="btn btn-link btn-block">Continue shopping</Link>
        </OrderSummary>
      </div>
    </div>
  )
}
