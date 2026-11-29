import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, toQuery } from '../api'
import { ProductGrid } from '../components/ProductCard'
import { EmptyState, Pagination, Spinner } from '../components/ui'
import { categoryLabel } from '../format'

const SORTS = [
  ['', 'Featured'],
  ['price_asc', 'Price: low to high'],
  ['price_desc', 'Price: high to low'],
  ['rating', 'Customer rating'],
  ['discount', 'Biggest discount'],
  ['newest', 'Newest'],
]

const PAGE_SIZE = 12

/** Browse + search results. All filter state lives in the URL so results are shareable. */
export default function Products() {
  const [params, setParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const sort = params.get('sort') || ''
  const minRating = params.get('minRating') || ''
  const page = Number(params.get('page') || 0)
  const [minPrice, setMinPrice] = useState(params.get('minPrice') || '')
  const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') || '')

  useEffect(() => {
    api('/categories').then(setCategories).catch(() => {})
  }, [])

  useEffect(() => {
    setMinPrice(params.get('minPrice') || '')
    setMaxPrice(params.get('maxPrice') || '')
    setResult(null)
    setError('')
    const query = toQuery({
      q, category, sort, minRating, page,
      minPrice: params.get('minPrice'), maxPrice: params.get('maxPrice'), size: PAGE_SIZE,
    })
    api(`/products${query}`).then(setResult).catch((e) => setError(e.message))
  }, [params]) // eslint-disable-line react-hooks/exhaustive-deps

  const update = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([k, v]) => (v === '' || v === null ? next.delete(k) : next.set(k, v)))
    if (!('page' in changes)) next.delete('page')
    setParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const applyPrice = (e) => {
    e.preventDefault()
    update({ minPrice, maxPrice })
  }

  const hasFilters = category || minRating || params.get('minPrice') || params.get('maxPrice')
  const title = q ? `Results for “${q}”` : category ? categoryLabel(category) : 'All products'
  const from = result ? result.page * result.size + 1 : 0
  const to = result ? Math.min(result.totalElements, from + result.content.length - 1) : 0

  return (
    <div className="container listing">
      <aside className={`filters ${filtersOpen ? 'open' : ''}`}>
        <div className="filters-head">
          <h3>Filters</h3>
          {hasFilters && (
            <button className="link-btn" onClick={() => setParams(q ? { q } : {})}>Clear all</button>
          )}
        </div>

        <div className="filter-group">
          <h4>Category</h4>
          <ul className="filter-list">
            <li>
              <button className={!category ? 'active' : ''} onClick={() => update({ category: '' })}>All categories</button>
            </li>
            {categories.map((c) => (
              <li key={c.name}>
                <button className={category === c.name ? 'active' : ''} onClick={() => update({ category: c.name })}>
                  {categoryLabel(c.name)} <span>{c.count}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <form className="filter-group" onSubmit={applyPrice}>
          <h4>Price</h4>
          <div className="price-inputs">
            <input type="number" min="0" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} aria-label="Minimum price" />
            <span>–</span>
            <input type="number" min="0" placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} aria-label="Maximum price" />
          </div>
          <button className="btn btn-outline btn-sm btn-block" type="submit">Apply</button>
        </form>

        <div className="filter-group">
          <h4>Customer rating</h4>
          <ul className="filter-list">
            {[['', 'Any rating'], ['4', '4★ & up'], ['3', '3★ & up']].map(([v, label]) => (
              <li key={v}>
                <button className={minRating === v ? 'active' : ''} onClick={() => update({ minRating: v })}>{label}</button>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <section className="listing-main">
        <div className="listing-head">
          <div>
            <h1>{title}</h1>
            {result && (
              <p className="muted">
                {result.totalElements === 0 ? 'No products found' : `Showing ${from}–${to} of ${result.totalElements} products`}
              </p>
            )}
          </div>
          <div className="listing-tools">
            <button className="btn btn-outline btn-sm show-sm" onClick={() => setFiltersOpen((o) => !o)}>
              {filtersOpen ? 'Hide filters' : 'Filters'}
            </button>
            <label className="sort">
              <span>Sort by</span>
              <select value={sort} onChange={(e) => update({ sort: e.target.value })}>
                {SORTS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
              </select>
            </label>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {!result && !error && <Spinner />}
        {result && result.content.length === 0 && (
          <EmptyState
            icon="🔍"
            title="No products match your search"
            text="Try different keywords or remove some filters."
            action={<Link to="/products" className="btn btn-primary">Browse all products</Link>}
          />
        )}
        {result && result.content.length > 0 && (
          <>
            <ProductGrid products={result.content} />
            <Pagination page={result.page} totalPages={result.totalPages} onChange={(p) => update({ page: p })} />
          </>
        )}
      </section>
    </div>
  )
}
