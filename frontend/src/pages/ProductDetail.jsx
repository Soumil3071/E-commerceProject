import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { ProductGrid } from '../components/ProductCard'
import { Breadcrumbs, EmptyState, QtyStepper, Spinner, Stars } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { useToast } from '../context/ToastContext'
import { categoryLabel, formatDate, formatPrice, FREE_SHIPPING_THRESHOLD } from '../format'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addToCart, isWishlisted, toggleWishlist } = useShop()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [related, setRelated] = useState([])
  const [error, setError] = useState('')
  const [image, setImage] = useState(0)
  const [qty, setQty] = useState(1)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setProduct(null)
    setError('')
    setImage(0)
    setQty(1)
    api(`/products/${id}`).then(setProduct).catch((e) => setError(e.message))
    api(`/products/${id}/reviews`).then(setReviews).catch(() => {})
    api(`/products/${id}/related`).then(setRelated).catch(() => {})
    window.scrollTo(0, 0)
  }, [id])

  if (error) {
    return (
      <div className="container">
        <EmptyState icon="😕" title={error} action={<Link to="/products" className="btn btn-primary">Back to shop</Link>} />
      </div>
    )
  }
  if (!product) return <Spinner />

  const images = product.images.length ? product.images : [product.thumbnail]
  const ownListing = user && product.sellerId === user.id
  const outOfStock = product.stock <= 0
  const saved = isWishlisted(product.id)

  const add = async (thenCheckout) => {
    setBusy(true)
    const ok = await addToCart(product.id, qty, { silent: thenCheckout })
    setBusy(false)
    if (ok && thenCheckout) navigate('/cart')
  }

  const onReviewAdded = (review) => {
    setReviews((r) => [review, ...r])
    const count = product.reviewCount + 1
    setProduct((p) => ({ ...p, reviewCount: count, rating: (p.rating * p.reviewCount + review.rating) / count }))
  }

  return (
    <div className="container">
      <Breadcrumbs items={[
        ['Home', '/'],
        [categoryLabel(product.category), `/products?category=${product.category}`],
        [product.name],
      ]} />

      <div className="pdp">
        <div className="gallery">
          <div className="gallery-main">
            <img src={images[image]} alt={product.name} />
          </div>
          {images.length > 1 && (
            <div className="gallery-thumbs">
              {images.map((src, i) => (
                <button key={src} className={i === image ? 'active' : ''} onClick={() => setImage(i)} aria-label={`Image ${i + 1}`}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pdp-info">
          <span className="eyebrow">{product.brand}</span>
          <h1>{product.name}</h1>
          <a href="#reviews" className="pdp-rating">
            <Stars value={product.rating} count={product.reviewCount} size="md" />
          </a>

          <div className="pdp-price">
            <span className="price price-lg">{formatPrice(product.finalPrice)}</span>
            {product.discountPercentage >= 1 && (
              <>
                <span className="price-old">{formatPrice(product.price)}</span>
                <span className="save">Save {Math.round(product.discountPercentage)}%</span>
              </>
            )}
          </div>

          <p className={`stock ${outOfStock ? 'out' : product.stock < 10 ? 'low' : ''}`}>
            {outOfStock ? 'Out of stock' : product.stock < 10 ? `Only ${product.stock} left — order soon` : 'In stock'}
          </p>

          {ownListing ? (
            <div className="alert alert-info">
              This is your listing. <Link to={`/sell/${product.id}`}>Edit it</Link>
            </div>
          ) : (
            <div className="pdp-buy">
              {!outOfStock && <QtyStepper value={qty} max={product.stock} onChange={setQty} />}
              <button className="btn btn-primary btn-lg" onClick={() => add(false)} disabled={outOfStock || busy}>Add to cart</button>
              <button className="btn btn-accent btn-lg" onClick={() => add(true)} disabled={outOfStock || busy}>Buy now</button>
              <button className={`btn btn-outline btn-lg heart-btn ${saved ? 'on' : ''}`} onClick={() => toggleWishlist(product.id)} aria-pressed={saved}>
                {saved ? '♥ Saved' : '♡ Save'}
              </button>
            </div>
          )}

          <ul className="pdp-perks">
            <li>🚚 {product.finalPrice >= FREE_SHIPPING_THRESHOLD ? 'Free shipping on this item' : `Free shipping on orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)}`}</li>
            <li>↩️ Cancel any time before it ships</li>
            <li>🏪 Sold by <strong>{product.sellerName}</strong></li>
          </ul>

          <div className="pdp-desc">
            <h3>About this item</h3>
            <p>{product.description}</p>
          </div>
        </div>
      </div>

      <section id="reviews" className="section reviews">
        <div className="section-head"><h2>Customer reviews</h2></div>
        <div className="reviews-layout">
          <div className="reviews-summary card">
            <div className="big-rating">{product.rating.toFixed(1)}</div>
            <Stars value={product.rating} size="md" />
            <p className="muted">{product.reviewCount} review{product.reviewCount === 1 ? '' : 's'}</p>
            {user && !ownListing && <ReviewForm productId={product.id} onAdded={onReviewAdded} />}
            {!user && <p className="muted"><Link to="/login" state={{ from: `/products/${product.id}` }}>Sign in</Link> to write a review.</p>}
          </div>
          <div className="reviews-list">
            {reviews.length === 0 && <p className="muted">No reviews yet. Be the first!</p>}
            {reviews.map((r) => (
              <article key={r.id} className="review">
                <div className="review-head">
                  <strong>{r.userName}</strong>
                  <span className="muted">{formatDate(r.createdAt)}</span>
                </div>
                <Stars value={r.rating} />
                {r.comment && <p>{r.comment}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>You may also like</h2>
            <Link to={`/products?category=${product.category}`}>More in {categoryLabel(product.category)} →</Link>
          </div>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  )
}

function ReviewForm({ productId, onAdded }) {
  const toast = useToast()
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  if (done) return <p className="alert alert-success">Thanks for your review!</p>

  const submit = async (e) => {
    e.preventDefault()
    if (!rating) return toast('Please choose a star rating', 'error')
    setBusy(true)
    try {
      const review = await api(`/products/${productId}/reviews`, { method: 'POST', body: { rating, comment } })
      onAdded(review)
      setDone(true)
      toast('Review posted')
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="review-form" onSubmit={submit}>
      <h4>Write a review</h4>
      <div className="star-picker" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button" key={n}
            className={(hover || rating) >= n ? 'on' : ''}
            onMouseEnter={() => setHover(n)}
            onClick={() => setRating(n)}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
          >★</button>
        ))}
      </div>
      <textarea rows="3" placeholder="What did you like or dislike?" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} />
      <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Posting…' : 'Post review'}</button>
    </form>
  )
}
