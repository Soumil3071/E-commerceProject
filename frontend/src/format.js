const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export const formatPrice = (n) => money.format(Number(n ?? 0))

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  })

/** "mens-shirts" -> "Mens Shirts" */
export const categoryLabel = (slug = '') =>
  slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')

export const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')

export const PAYMENT_LABELS = { CARD: 'Credit / Debit card', UPI: 'UPI', COD: 'Cash on delivery' }

export const FREE_SHIPPING_THRESHOLD = 50
