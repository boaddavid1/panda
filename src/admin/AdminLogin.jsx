import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    // Simple authentication - in production, use proper auth
    if (email === 'admin@pandacollections.com' && password === 'admin123') {
      localStorage.setItem('isAdmin', 'true')
      navigate('/admin')
    } else {
      alert('Invalid credentials. Use admin@pandacollections.com / admin123')
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg)',
      padding: '16px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '400px',
        background: 'var(--tile)',
        padding: '32px 24px',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-xl)',
        border: '1px solid var(--line)',
        boxSizing: 'border-box'
      }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: 600,
          marginBottom: '8px',
          textAlign: 'center'
        }}>Admin Portal</h1>
        <p style={{
          color: 'var(--mute)',
          textAlign: 'center',
          marginBottom: '32px'
        }}>Sign in to manage your store</p>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg)',
                color: 'var(--ink)',
                fontSize: '14px'
              }}
              placeholder="admin@pandacollections.com"
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg)',
                color: 'var(--ink)',
                fontSize: '14px'
              }}
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            className="btn"
            style={{ width: '100%', textAlign: 'center' }}
          >
            Sign In
          </button>
        </form>
        <p style={{
          color: 'var(--mute)',
          fontSize: '12px',
          textAlign: 'center',
          marginTop: '24px'
        }}>
          Demo: admin@pandacollections.com / admin123
        </p>
      </div>
    </div>
  )
}
