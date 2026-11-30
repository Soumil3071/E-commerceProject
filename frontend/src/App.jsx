import { Link, Route, Routes } from 'react-router-dom'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import { AdminRoute, EmptyState, ProtectedRoute } from './components/ui'
import { MyListings, Profile, Security, Wishlist } from './pages/Account'
import { AdminDashboard, AdminOrders, AdminProducts, AdminUsers } from './pages/Admin'
import { Login, Signup } from './pages/Auth'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Home from './pages/Home'
import ListingForm from './pages/ListingForm'
import { OrderDetail, Orders } from './pages/Orders'
import ProductDetail from './pages/ProductDetail'
import Products from './pages/Products'

const secure = (el) => <ProtectedRoute>{el}</ProtectedRoute>
const adminOnly = (el) => <AdminRoute>{el}</AdminRoute>

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/cart" element={secure(<Cart />)} />
          <Route path="/checkout" element={secure(<Checkout />)} />
          <Route path="/orders" element={secure(<Orders />)} />
          <Route path="/orders/:id" element={secure(<OrderDetail />)} />
          <Route path="/wishlist" element={secure(<Wishlist />)} />
          <Route path="/account" element={secure(<Profile />)} />
          <Route path="/account/security" element={secure(<Security />)} />
          <Route path="/account/listings" element={secure(<MyListings />)} />
          <Route path="/sell" element={secure(<ListingForm />)} />
          <Route path="/sell/:id" element={secure(<ListingForm />)} />
          <Route path="/admin" element={adminOnly(<AdminDashboard />)} />
          <Route path="/admin/orders" element={adminOnly(<AdminOrders />)} />
          <Route path="/admin/products" element={adminOnly(<AdminProducts />)} />
          <Route path="/admin/users" element={adminOnly(<AdminUsers />)} />
          <Route path="*" element={
            <div className="container">
              <EmptyState icon="🧭" title="Page not found" text="The page you’re looking for doesn’t exist."
                action={<Link to="/" className="btn btn-primary">Go home</Link>} />
            </div>
          } />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
