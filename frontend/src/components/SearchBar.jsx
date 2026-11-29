import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { api, toQuery } from '../api'
import { formatPrice } from '../format'

/** Search box with debounced live suggestions; Enter goes to the full results page. */
export default function SearchBar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const [text, setText] = useState(params.get('q') || '')
  const [suggestions, setSuggestions] = useState([])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const boxRef = useRef(null)

  // Keep the box in sync when navigating between searches.
  useEffect(() => {
    if (location.pathname === '/products') setText(params.get('q') || '')
  }, [location.pathname, params])

  useEffect(() => {
    const q = text.trim()
    if (q.length < 2) {
      setSuggestions([])
      return
    }
    let cancelled = false
    const timer = setTimeout(() => {
      api(`/products/suggest${toQuery({ q })}`)
        .then((s) => { if (!cancelled) { setSuggestions(s); setActive(-1) } })
        .catch(() => {})
    }, 200)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [text])

  useEffect(() => {
    const close = (e) => { if (!boxRef.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const submit = (e) => {
    e.preventDefault()
    setOpen(false)
    if (active >= 0 && suggestions[active]) {
      navigate(`/products/${suggestions[active].id}`)
      return
    }
    navigate(`/products${toQuery({ q: text.trim() })}`)
  }

  const onKeyDown = (e) => {
    if (!open || suggestions.length === 0) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % suggestions.length) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1)) }
    if (e.key === 'Escape') setOpen(false)
  }

  const showDropdown = open && text.trim().length >= 2 && suggestions.length > 0

  return (
    <form className="search" onSubmit={submit} ref={boxRef} role="search">
      <input
        type="search"
        placeholder="Search for products, brands and more"
        value={text}
        onChange={(e) => { setText(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        aria-label="Search products"
        aria-expanded={showDropdown}
        autoComplete="off"
      />
      <button type="submit" aria-label="Search">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      </button>
      {showDropdown && (
        <ul className="suggestions" role="listbox">
          {suggestions.map((s, i) => (
            <li key={s.id} role="option" aria-selected={i === active}>
              <button
                type="button"
                className={i === active ? 'active' : ''}
                onMouseEnter={() => setActive(i)}
                onClick={() => { setOpen(false); navigate(`/products/${s.id}`) }}
              >
                <img src={s.thumbnail} alt="" />
                <span className="suggestion-name">{s.name}</span>
                <span className="suggestion-price">{formatPrice(s.finalPrice)}</span>
              </button>
            </li>
          ))}
          <li>
            <button type="submit" className="suggestion-all" onClick={() => setActive(-1)}>
              See all results for “{text.trim()}” →
            </button>
          </li>
        </ul>
      )}
    </form>
  )
}
