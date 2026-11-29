import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="logo">
            <span className="logo-mark">S</span>
            <span>ShopHub</span>
          </Link>
          <p>A friendly marketplace to discover great products — or sell your own.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/products">All products</Link>
          <Link to="/products?sort=discount">Today’s deals</Link>
          <Link to="/products?sort=rating">Top rated</Link>
        </div>
        <div>
          <h4>Account</h4>
          <Link to="/account">My account</Link>
          <Link to="/orders">Orders</Link>
          <Link to="/wishlist">Wishlist</Link>
        </div>
        <div>
          <h4>Sell</h4>
          <Link to="/sell">List an item</Link>
          <Link to="/account/listings">My listings</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} ShopHub — demo e-commerce project</span>
        <span>Product data & images: DummyJSON</span>
      </div>
    </footer>
  )
}
