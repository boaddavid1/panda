import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import logoWhite from '../assets/logo-white.png'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    // Simple authentication - in production, use proper auth
    if (email.trim() === 'admin@pandacollections.com' && password === 'admin123') {
      localStorage.setItem('isAdmin', 'true')
      navigate('/admin')
    } else {
      setError('Invalid credentials. Use admin@pandacollections.com / admin123')
    }
  }

  return (
    <div className="admin-login-page">
      {/* Left Half: Brand & Logo Showcase */}
      <div className="admin-login-brand">
        <div className="admin-login-brand-glow" aria-hidden="true" />
        <div className="admin-login-brand-inner">
          <span className="admin-login-badge">Store Management</span>
          <img
            src={logoWhite}
            alt="Panda Collections"
            className="admin-login-logo"
          />
          <p className="admin-login-tagline">
            Curated Urban Streetwear &amp; Apparel — Orders, Inventory &amp; Catalog Control.
          </p>
        </div>
      </div>

      {/* Right Half: Login Form */}
      <div className="admin-login-form-side">
        <div className="admin-login-card">
          <Link to="/" className="admin-login-back">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back to Storefront
          </Link>

          <div className="admin-login-header">
            <h1>Admin Portal<span className="dot">.</span></h1>
            <p>Sign in with your administrator credentials to manage your store.</p>
          </div>

          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="admin-login-form">
            <div className="admin-login-field">
              <label htmlFor="admin-email">Email Address</label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (error) setError('') }}
                required
                placeholder="admin@pandacollections.com"
                autoComplete="email"
              />
            </div>

            <div className="admin-login-field">
              <label htmlFor="admin-password">Password</label>
              <div className="admin-login-password-wrap">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); if (error) setError('') }}
                  required
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="admin-login-eye"
                  onClick={() => setShowPassword(prev => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button type="submit" className="admin-login-submit">
              Sign In to Dashboard →
            </button>
          </form>

          <div className="admin-login-demo">
            <span>Demo credentials</span>
            <code>admin@pandacollections.com / admin123</code>
          </div>
        </div>
      </div>
    </div>
  )
}
