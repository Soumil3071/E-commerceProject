import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext'
import { formatPrice, categoryLabel } from '../format'
import { Stars } from './ui'

export default function ProductCard({ product }) {
  const { addToCart, isWishlisted, toggleWishlist } = useShop()
  const [adding, setAdding] = useState(false)
  const saved = isWishlisted(product.id)
  const discounted = product.discountPercentage >= 1
  const outOfStock = product.stock <= 0

  const add = async () => {
    setAdding(true)
    await addToCart(product.id)
    setAdding(false)
  }

  return (
    <article className="card product-card">
      <Link to={`/products/${product.id}`} className="product-card-media">
        <img src={product.thumbnail} alt={product.name} loading="lazy" />
        {discounted && <span className="discount-tag">-{Math.round(product.discountPercentage)}%</span>}
      </Link>
      <button
        className={`heart ${saved ? 'on' : ''}`}
        onClick={() => toggleWishlist(product.id)}
        aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
        aria-pressed={saved}
      >
        {saved ? '♥' : '♡'}
      </button>
      <div className="product-card-body">
        <span className="eyebrow">{product.brand || categoryLabel(product.category)}</span>
        <Link to={`/products/${product.id}`} className="product-card-title">{product.name}</Link>
        <Stars value={product.rating} count={product.reviewCount} />
        <div className="price-row">
          <span className="price">{formatPrice(product.finalPrice)}</span>
          {discounted && <span className="price-old">{formatPrice(product.price)}</span>}
        </div>
        <button className="btn btn-primary btn-block" onClick={add} disabled={outOfStock || adding}>
          {outOfStock ? 'Out of stock' : adding ? 'Adding…' : 'Add to cart'}
        </button>
      </div>
    </article>
  )
}

export function ProductGrid({ products }) {
  return (
    <div className="product-grid">
      {products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  )
}
