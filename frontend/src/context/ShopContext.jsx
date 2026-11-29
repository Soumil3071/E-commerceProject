import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'

const ShopContext = createContext(null)
const EMPTY_CART = { items: [], itemCount: 0, subtotal: 0, shippingFee: 0, total: 0 }

/** Cart and wishlist state for the signed-in user, shared by the navbar, cards and pages. */
export function ShopProvider({ children }) {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [cart, setCart] = useState(EMPTY_CART)
  // Id of the user whose cart is loaded. Tying readiness to the user (not a boolean) means the first
  // render after sign-in / session restore is already "not ready", so pages never mistake "not loaded" for "empty".
  const [cartOwner, setCartOwner] = useState(null)
  const cartReady = !user || cartOwner === user.id
  const [wishlist, setWishlist] = useState([])

  useEffect(() => {
    if (!user) {
      setCart(EMPTY_CART)
      setWishlist([])
      setCartOwner(null)
      return
    }
    api('/cart').then(setCart).catch(() => {}).finally(() => setCartOwner(user.id))
    api('/wishlist').then(setWishlist).catch(() => {})
  }, [user])

  const requireLogin = useCallback(() => {
    if (user) return true
    toast('Please sign in first', 'error')
    navigate('/login', { state: { from: location.pathname + location.search } })
    return false
  }, [user, toast, navigate, location])

  const run = useCallback(async (promise, onOk, message) => {
    try {
      const data = await promise
      onOk(data)
      if (message) toast(message)
      return true
    } catch (e) {
      toast(e.message, 'error')
      return false
    }
  }, [toast])

  const addToCart = useCallback((productId, quantity = 1, { silent = false } = {}) => {
    if (!requireLogin()) return Promise.resolve(false)
    return run(api('/cart', { method: 'POST', body: { productId, quantity } }), setCart, silent ? null : 'Added to cart')
  }, [requireLogin, run])

  const updateQuantity = useCallback(
    (productId, quantity) => run(api(`/cart/${productId}`, { method: 'PUT', body: { quantity } }), setCart),
    [run],
  )

  const removeFromCart = useCallback(
    (productId) => run(api(`/cart/${productId}`, { method: 'DELETE' }), setCart, 'Removed from cart'),
    [run],
  )

  const refreshCart = useCallback(() => (user ? api('/cart').then(setCart).catch(() => {}) : null), [user])

  const isWishlisted = useCallback((id) => wishlist.some((p) => p.id === id), [wishlist])

  const toggleWishlist = useCallback((productId) => {
    if (!requireLogin()) return
    const saved = wishlist.some((p) => p.id === productId)
    run(
      api(`/wishlist/${productId}`, { method: saved ? 'DELETE' : 'POST' }),
      setWishlist,
      saved ? 'Removed from wishlist' : 'Saved to wishlist',
    )
  }, [requireLogin, run, wishlist])

  return (
    <ShopContext.Provider
      value={{ cart, cartReady, wishlist, addToCart, updateQuantity, removeFromCart, refreshCart, isWishlisted, toggleWishlist }}
    >
      {children}
    </ShopContext.Provider>
  )
}

export const useShop = () => useContext(ShopContext)
