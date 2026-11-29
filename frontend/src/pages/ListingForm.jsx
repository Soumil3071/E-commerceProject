import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { AccountLayout, Spinner } from '../components/ui'
import { useToast } from '../context/ToastContext'
import { categoryLabel, formatPrice } from '../format'

const EMPTY = { name: '', description: '', category: '', brand: '', price: '', discountPercentage: '0', stock: '1', images: [''] }

/** Create (/sell) or edit (/sell/:id) one of the user's own listings. */
export default function ListingForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState(id ? null : EMPTY)
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api('/categories').then(setCategories).catch(() => {})
    if (!id) return
    api(`/products/${id}`)
      .then((p) => setForm({
        name: p.name, description: p.description, category: p.category, brand: p.brand || '',
        price: String(p.price), discountPercentage: String(p.discountPercentage), stock: String(p.stock),
        images: p.images.length ? p.images : [p.thumbnail],
      }))
      .catch((e) => setError(e.message))
  }, [id])

  if (!form) return <AccountLayout title="Edit listing">{error ? <div className="alert alert-error">{error}</div> : <Spinner />}</AccountLayout>

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const setImage = (i, v) => setForm((f) => ({ ...f, images: f.images.map((x, j) => (j === i ? v : x)) }))
  const addImage = () => setForm((f) => ({ ...f, images: [...f.images, ''] }))
  const removeImage = (i) => setForm((f) => ({ ...f, images: f.images.filter((_, j) => j !== i) }))

  const price = Number(form.price) || 0
  const sale = price * (1 - (Number(form.discountPercentage) || 0) / 100)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const body = {
      ...form,
      price: Number(form.price),
      discountPercentage: Number(form.discountPercentage || 0),
      stock: Number(form.stock),
      images: form.images.map((s) => s.trim()).filter(Boolean),
    }
    try {
      const saved = await api(id ? `/products/${id}` : '/products', { method: id ? 'PUT' : 'POST', body })
      toast(id ? 'Listing updated' : 'Your item is now live!')
      navigate(`/products/${saved.id}`)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <AccountLayout title={id ? 'Edit listing' : 'Sell an item'}>
      <form className="two-col" onSubmit={submit}>
        <div className="card form-card">
          <div className="form">
            {error && <div className="alert alert-error">{error}</div>}
            <label className="field"><span>Title</span><input value={form.name} onChange={set('name')} required maxLength={120} placeholder="e.g. Vintage leather backpack" /></label>
            <label className="field"><span>Description</span><textarea rows="5" value={form.description} onChange={set('description')} required maxLength={2000} placeholder="Condition, size, what’s included…" /></label>
            <div className="form-row">
              <label className="field">
                <span>Category</span>
                <input list="category-options" value={form.category} onChange={set('category')} required maxLength={60} placeholder="Choose or type a new one" />
                <datalist id="category-options">
                  {categories.map((c) => <option key={c.name} value={c.name}>{categoryLabel(c.name)}</option>)}
                </datalist>
              </label>
              <label className="field"><span>Brand <em>(optional)</em></span><input value={form.brand} onChange={set('brand')} maxLength={60} /></label>
            </div>
            <div className="form-row three">
              <label className="field"><span>Price ($)</span><input type="number" min="0.01" step="0.01" value={form.price} onChange={set('price')} required /></label>
              <label className="field"><span>Discount (%)</span><input type="number" min="0" max="90" step="0.1" value={form.discountPercentage} onChange={set('discountPercentage')} /></label>
              <label className="field"><span>Stock</span><input type="number" min="0" step="1" value={form.stock} onChange={set('stock')} required /></label>
            </div>

            <div className="field">
              <span>Image URLs <em>(first image is the cover)</em></span>
              {form.images.map((url, i) => (
                <div key={i} className="image-input">
                  <input type="url" value={url} onChange={(e) => setImage(i, e.target.value)} placeholder="https://…/photo.jpg" required={i === 0} />
                  {form.images.length > 1 && <button type="button" className="btn btn-outline btn-sm" onClick={() => removeImage(i)} aria-label="Remove image">✕</button>}
                </div>
              ))}
              {form.images.length < 8 && <button type="button" className="link-btn" onClick={addImage}>+ Add another image</button>}
            </div>
          </div>
        </div>

        <aside className="card summary">
          <h3>Preview</h3>
          <div className="preview-img">
            {form.images[0] ? <img src={form.images[0]} alt="" onError={(e) => { e.currentTarget.style.opacity = 0.2 }} /> : <span>No image yet</span>}
          </div>
          <strong className="preview-name">{form.name || 'Your item title'}</strong>
          <div className="price-row">
            <span className="price">{formatPrice(sale)}</span>
            {Number(form.discountPercentage) > 0 && <span className="price-old">{formatPrice(price)}</span>}
          </div>
          <button className="btn btn-accent btn-lg btn-block" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Publish listing'}</button>
        </aside>
      </form>
    </AccountLayout>
  )
}
