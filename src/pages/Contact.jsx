import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function Contact() {
  const [formSubmitted, setFormSubmitted] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormSubmitted(true)
  }

  const requestCatalog = () => {
    setMessage('Please send me your latest 2026 Lookbook and seasonal drop guide.')
    const msgElement = document.getElementById('msg')
    if (msgElement) msgElement.focus()
  }

  if (formSubmitted) {
    return (
      <main className="wrap" id="contact" style={{ paddingTop: '120px', minHeight: '60vh' }}>
        <div className="crumb"><Link to="/">Home</Link> / Contact</div>
        <div className="ct">
          <div className="cf ok">
            ✓ Thank you! Your message has been received.<br />
            We will reply within one working day.
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="wrap" id="contact" style={{ paddingTop: '120px', minHeight: '60vh' }}>
      <div className="crumb"><Link to="/">Home</Link> / Contact</div>
      <div className="ct">
        <div>
          <h1>Get in touch with us</h1>
          <p className="lead">Thanks for stopping by! Whether you have a question about an order, a product or delivery, we are here to help.</p>
          <p className="lead">Drop us a line or use the contact form to get in touch.</p>
          <div className="info">
            <div>
              <div className="icon-badge terracotta">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <div>
                <small>Email us</small>
                <b><a href="mailto:hello@pandacollections.com">hello@pandacollections.com</a></b>
              </div>
            </div>
            <div>
              <div className="icon-badge sage">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              </div>
              <div>
                <small>Call us</small>
                <b><a href="tel:0541492783">0541492783</a></b>
              </div>
            </div>
            <div>
              <div className="icon-badge amber">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </div>
              <div>
                <small>Instagram</small>
                <b><a href="https://instagram.com/pandacollections" target="_blank" rel="noopener noreferrer">@pandacollections</a></b>
              </div>
            </div>
            <div>
              <div className="icon-badge blue">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                </svg>
              </div>
              <div>
                <small>TikTok</small>
                <b><a href="https://tiktok.com/@pandacollections" target="_blank" rel="noopener noreferrer">@pandacollections</a></b>
              </div>
            </div>
          </div>
        </div>
        <form className="cf" onSubmit={handleSubmit}>
          <input aria-label="First name" placeholder="Name*" required />
          <input aria-label="Last name" placeholder="Last name*" required />
          <input className="full" type="email" aria-label="Email" placeholder="Email*" required />
          <textarea
            className="full"
            id="msg"
            aria-label="Your message"
            placeholder="Your message*"
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button className="add">Send message</button>
        </form>
      </div>
      <div className="cta">
        <div>
          <h2>Get our 2026 Lookbook</h2>
          <p>Discover every drop, garment fit, heavyweight fabric specs, and seasonal streetwear styling in one curated guide.</p>
        </div>
        <button onClick={requestCatalog}>Request Lookbook</button>
      </div>
    </main>
  )
}
