import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="auth">
      <div className="auth-art">
        <div>
          <span className="logo-mark big">S</span>
          <h2>Shop smarter with ShopHub</h2>
          <p>Thousands of products, fast delivery and a place to sell your own things — all with one account.</p>
          <ul>
            <li>✓ Track every order in one place</li>
            <li>✓ Save favourites to your wishlist</li>
            <li>✓ List items for sale in minutes</li>
          </ul>
        </div>
      </div>
      <div className="auth-form-wrap">
        <div className="auth-form">
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  )
}

function useAfterAuth() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'
  return { from, go: () => navigate(from, { replace: true }) }
}

export function Login() {
  const { user, login } = useAuth()
  const toast = useToast()
  const { from, go } = useAfterAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={from} replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const u = await login(email, password)
      toast(`Welcome back, ${u.name.split(' ')[0]}!`)
      go()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Sign in" subtitle="Welcome back! Please enter your details.">
      <form onSubmit={submit} className="form">
        {error && <div className="alert alert-error">{error}</div>}
        <label className="field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" autoFocus />
        </label>
        <label className="field">
          <span>Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </label>
        <button className="btn btn-primary btn-lg btn-block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <button
        type="button"
        className="demo-hint"
        onClick={() => { setEmail('demo@shophub.com'); setPassword('demo123') }}
      >
        Try the demo account: <strong>demo@shophub.com</strong> / <strong>demo123</strong> (click to fill)
      </button>
      <p className="auth-switch">
        New to ShopHub? <Link to="/signup" state={{ from }}>Create an account</Link>
      </p>
    </AuthShell>
  )
}

export function Signup() {
  const { user, signup } = useAuth()
  const toast = useToast()
  const { from, go } = useAfterAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={from} replace />

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password.length < 6) return setError('Password must be at least 6 characters')
    if (form.password !== form.confirm) return setError('Passwords do not match')
    setBusy(true)
    try {
      await signup(form.name, form.email, form.password)
      toast('Account created — welcome to ShopHub!')
      go()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute.">
      <form onSubmit={submit} className="form">
        {error && <div className="alert alert-error">{error}</div>}
        <label className="field">
          <span>Full name</span>
          <input value={form.name} onChange={set('name')} required autoComplete="name" autoFocus maxLength={80} />
        </label>
        <label className="field">
          <span>Email</span>
          <input type="email" value={form.email} onChange={set('email')} required autoComplete="email" />
        </label>
        <div className="form-row">
          <label className="field">
            <span>Password</span>
            <input type="password" value={form.password} onChange={set('password')} required minLength={6} autoComplete="new-password" />
          </label>
          <label className="field">
            <span>Confirm password</span>
            <input type="password" value={form.confirm} onChange={set('confirm')} required autoComplete="new-password" />
          </label>
        </div>
        <button className="btn btn-primary btn-lg btn-block" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login" state={{ from }}>Sign in</Link>
      </p>
    </AuthShell>
  )
}
