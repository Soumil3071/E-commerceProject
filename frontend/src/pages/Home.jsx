import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { ProductGrid } from '../components/ProductCard'
import { Spinner } from '../components/ui'
import { categoryLabel } from '../format'

export default function Home() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/home').then(setData).catch((e) => setError(e.message))
  }, [])

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="hero-kicker">New season · Up to 20% off</span>
            <h1>Everything you need,<br />all in one marketplace.</h1>
            <p>Shop phones, fashion, home goods and more from trusted sellers — or list your own items in minutes.</p>
            <div className="hero-cta">
              <Link to="/products" className="btn btn-accent btn-lg">Start shopping</Link>
              <Link to="/sell" className="btn btn-ghost-light btn-lg">Sell an item</Link>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <img src="https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/1.webp" alt="" />
            <img src="https://cdn.dummyjson.com/product-images/mens-watches/rolex-submariner-watch/1.webp" alt="" />
            <img src="https://cdn.dummyjson.com/product-images/womens-bags/heshe-women's-leather-bag/1.webp" alt="" />
          </div>
        </div>
      </section>

      <div className="container perks">
        <div><strong>🚚 Free shipping</strong><span>On orders over $50</span></div>
        <div><strong>↩️ Easy cancellation</strong><span>Until your order ships</span></div>
        <div><strong>🔒 Secure checkout</strong><span>Card, UPI or cash on delivery</span></div>
        <div><strong>🏷️ Sell with us</strong><span>List items for free</span></div>
      </div>

      {error && <div className="container"><div className="alert alert-error">{error}</div></div>}
      {!data && !error && <Spinner />}

      {data && (
        <>
          <section className="container section">
            <div className="section-head">
              <h2>Shop by category</h2>
              <Link to="/products">View all →</Link>
            </div>
            <div className="category-grid">
              {data.categories.map((c) => (
                <Link key={c.name} to={`/products?category=${c.name}`} className="category-tile">
                  <img src={c.image} alt="" loading="lazy" />
                  <span>{categoryLabel(c.name)}</span>
                  <small>{c.count} items</small>
                </Link>
              ))}
            </div>
          </section>

          <section className="container section">
            <div className="section-head">
              <h2>🔥 Best deals</h2>
              <Link to="/products?sort=discount">See more →</Link>
            </div>
            <ProductGrid products={data.deals} />
          </section>

          <section className="container section">
            <div className="section-head">
              <h2>⭐ Top rated</h2>
              <Link to="/products?sort=rating">See more →</Link>
            </div>
            <ProductGrid products={data.topRated} />
          </section>
        </>
      )}
    </>
  )
}
