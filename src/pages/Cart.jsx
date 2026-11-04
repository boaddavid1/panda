import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getCartItems, updateItemQuantity, removeItemFromCart, clearCartItems } from '../data/cartStore'
import { createOrder } from '../data/ordersStore'
import RenderImage from '../components/RenderImage'

export default function Cart() {
  const [items, setItems] = useState([])
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [promoCode, setPromoCode] = useState('')
  const [promoDiscount, setPromoDiscount] = useState(0)
  const [promoMessage, setPromoMessage] = useState('')

  // Checkout form state
  const [shippingMethod, setShippingMethod] = useState('standard')
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [formData, setFormData] = useState({
    fullName: 'Alex Morgan',
    email: 'alex.morgan@example.com',
    phone: '0541492783',
    address: '12 Ring Road Central',
    city: 'Accra',
    postalCode: 'GA-183-9201',
    cardNumber: '•••• •••• •••• 4242',
    cardExpiry: '12/28',
    cardCvc: '883',
    momoNumber: '0541492783',
    momoNetwork: 'MTN'
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderComplete, setOrderComplete] = useState(null)

  const reloadCart = () => {
    setItems(getCartItems())
  }

  useEffect(() => {
    reloadCart()
    window.addEventListener('cart_updated', reloadCart)
    return () => window.removeEventListener('cart_updated', reloadCart)
  }, [])

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const discountAmount = (subtotal * promoDiscount)
  const shippingCost = items.length === 0 ? 0 : (shippingMethod === 'express' ? 35 : (subtotal >= 300 ? 0 : 20))
  const tax = (subtotal - discountAmount) * 0.05
  const total = Math.max(0, subtotal - discountAmount + shippingCost + tax)
  const totalItemsCount = items.reduce((sum, item) => sum + item.quantity, 0)

  const handleApplyPromo = (e) => {
    e.preventDefault()
    const code = promoCode.trim().toUpperCase()
    if (code === 'SAVE10' || code === 'WELCOME10') {
      setPromoDiscount(0.1)
      setPromoMessage('10% discount applied!')
    } else if (code === 'SAVE20') {
      setPromoDiscount(0.2)
      setPromoMessage('20% discount applied!')
    } else {
      setPromoDiscount(0)
      setPromoMessage('Invalid coupon code. Try SAVE10')
    }
  }

  const handlePlaceOrder = (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setTimeout(() => {
      setIsSubmitting(false)
      const newOrder = createOrder({
        customer: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          postalCode: formData.postalCode,
          region: 'Greater Accra',
          notes: ''
        },
        payment: {
          method: paymentMethod,
          momoNetwork: formData.momoNetwork,
          momoNumber: formData.momoNumber,
          cardNumber: formData.cardNumber
        },
        shipping: {
          method: shippingMethod,
          cost: shippingCost
        },
        items: [...items],
        subtotal,
        discountAmount,
        shippingCost,
        tax,
        total
      })
      setOrderComplete(newOrder)
      clearCartItems()
    }, 1200)
  }

  return (
    <div className="cart-page-wrap">
      <main className="wrap" style={{ paddingTop: '100px', minHeight: '75vh', paddingBottom: '60px' }}>
        {/* Breadcrumb */}
        <div className="crumb">
          <Link to="/">Home</Link> / <span>Shopping Cart</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '28px' }}>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: 700, margin: '0 0 6px', color: 'var(--ink)' }}>
              Shopping Cart
            </h1>
            <p style={{ color: 'var(--mute)', margin: 0, fontSize: '14px' }}>
              {totalItemsCount} item{totalItemsCount === 1 ? '' : 's'} in your bag
            </p>
          </div>
          {items.length > 0 && (
            <button
              onClick={() => clearCartItems()}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--mute)',
                fontSize: '13px',
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
              onMouseEnter={(e) => e.target.style.color = 'var(--highlight)'}
              onMouseLeave={(e) => e.target.style.color = 'var(--mute)'}
            >
              Clear Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          /* Empty Cart State */
          <div style={{
            background: '#ffffff',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--line)',
            padding: '80px 24px',
            textAlign: 'center',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'var(--surface-alt)',
              margin: '0 auto 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--mute)'
            }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '8px', color: 'var(--ink)' }}>
              Your bag is currently empty
            </h2>
            <p style={{ color: 'var(--mute)', maxWidth: '420px', margin: '0 auto 24px', fontSize: '14px' }}>
              Discover our latest collection of premium streetwear tees, heavyweight hoodies, denim, and wardrobe essentials.
            </p>
            <Link to="/shop" className="btn" style={{ padding: '12px 32px', fontSize: '13px' }}>
              Explore Products →
            </Link>
          </div>
        ) : (
          /* Cart Grid: Items on Left, Summary on Right */
          <div className="cart-grid">
            {/* Items List */}
            <div className="cart-items-container">
              <div style={{
                background: '#ffffff',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--line)',
                boxShadow: 'var(--shadow-sm)',
                overflow: 'hidden'
              }}>
                <div style={{
                  padding: '16px 24px',
                  background: 'var(--surface)',
                  borderBottom: '1px solid var(--line)',
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr 1fr auto',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: 'var(--mute)',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase'
                }} className="cart-table-head">
                  <span>Product</span>
                  <span>Price</span>
                  <span>Quantity</span>
                  <span style={{ textAlign: 'right' }}>Total</span>
                  <span style={{ width: '24px' }}></span>
                </div>

                <div className="cart-items-list">
                  {items.map((item) => (
                    <div
                      key={`${item.id}-${item.size || 'default'}-${item.color || 'default'}`}
                      style={{
                        padding: '20px 24px',
                        borderBottom: '1px solid var(--line)',
                        display: 'grid',
                        gridTemplateColumns: '2fr 1fr 1fr 1fr auto',
                        alignItems: 'center',
                        gap: '16px'
                      }}
                      className="cart-item-row"
                    >
                      {/* Product Thumbnail & Details */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{
                          width: '70px',
                          height: '70px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--line)',
                          background: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                          flexShrink: 0
                        }}>
                          {typeof (item.svg || item.image) === 'string' && (item.svg || item.image).trim().startsWith('<svg') ? (
                            <div dangerouslySetInnerHTML={{ __html: item.svg || item.image }} style={{ transform: 'scale(0.55)' }} />
                          ) : (
                            <img src={item.svg || item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                          )}
                        </div>
                        <div>
                          <Link to={`/product/${item.id}`} style={{ fontWeight: 600, fontSize: '15px', color: 'var(--ink)' }}>
                            {item.name}
                          </Link>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginTop: '6px', flexWrap: 'wrap' }}>
                            {item.size && (
                              <span style={{
                                fontSize: '11px',
                                fontWeight: 700,
                                background: 'var(--highlight-light)',
                                color: 'var(--highlight)',
                                padding: '2px 8px',
                                borderRadius: '4px'
                              }}>
                                Size: {item.size}
                              </span>
                            )}
                            {item.color && (
                              <span style={{
                                fontSize: '11px',
                                fontWeight: 600,
                                background: 'var(--surface)',
                                border: '1px solid var(--line)',
                                color: 'var(--ink)',
                                padding: '2px 8px',
                                borderRadius: '4px'
                              }}>
                                Color: {item.color}
                              </span>
                            )}
                            <span style={{ fontSize: '11px', color: 'var(--mute)' }}>
                              SKU: {item.sku}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Unit Price */}
                      <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--ink)' }}>
                        GH₵{item.price.toFixed(2)}
                      </div>

                      {/* Quantity Stepper */}
                      <div>
                        <div className="qty" style={{ width: '108px', height: '36px' }}>
                          <button
                            onClick={() => updateItemQuantity(item.id, item.quantity - 1, item.size, item.color)}
                            aria-label="Decrease quantity"
                            style={{ fontSize: '15px' }}
                          >
                            −
                          </button>
                          <span style={{ fontSize: '13px' }}>{item.quantity}</span>
                          <button
                            onClick={() => updateItemQuantity(item.id, item.quantity + 1, item.size, item.color)}
                            aria-label="Increase quantity"
                            style={{ fontSize: '15px' }}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Total */}
                      <div style={{ textAlign: 'right', fontWeight: 700, fontSize: '15px', color: 'var(--highlight)' }}>
                        GH₵{(item.price * item.quantity).toFixed(2)}
                      </div>

                      {/* Remove Button */}
                      <div>
                        <button
                          onClick={() => removeItemFromCart(item.id, item.size, item.color)}
                          aria-label={`Remove ${item.name}`}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#9ca3af',
                            padding: '6px',
                            borderRadius: '50%',
                            transition: 'var(--transition)'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.color = '#ef4444'
                            e.currentTarget.style.background = '#fef2f2'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.color = '#9ca3af'
                            e.currentTarget.style.background = 'none'
                          }}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{
                  padding: '16px 24px',
                  background: 'var(--surface)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '13px'
                }}>
                  <Link to="/shop" style={{ color: 'var(--highlight)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    ← Continue Shopping
                  </Link>
                  <span style={{ color: 'var(--mute)' }}>
                    Free standard shipping on orders over GH₵300
                  </span>
                </div>
              </div>
            </div>

            {/* Order Summary Sidebar */}
            <div className="cart-summary-sidebar">
              <div style={{
                background: '#ffffff',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--line)',
                padding: '24px',
                boxShadow: 'var(--shadow-sm)',
                position: 'sticky',
                top: '90px'
              }}>
                <h2 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 20px', color: 'var(--ink)' }}>
                  Order Summary
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mute)' }}>
                    <span>Subtotal</span>
                    <span style={{ color: 'var(--ink)', fontWeight: 500 }}>GH₵{subtotal.toFixed(2)}</span>
                  </div>

                  {promoDiscount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--highlight)' }}>
                      <span>Discount ({promoDiscount * 100}%)</span>
                      <span style={{ fontWeight: 600 }}>-GH₵{discountAmount.toFixed(2)}</span>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mute)' }}>
                    <span>Estimated Shipping</span>
                    <span style={{ color: 'var(--ink)', fontWeight: 500 }}>
                      {shippingCost === 0 ? (
                        <span style={{ color: 'var(--accent-sage)', fontWeight: 600 }}>FREE</span>
                      ) : (
                        `GH₵${shippingCost.toFixed(2)}`
                      )}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mute)' }}>
                    <span>Estimated Tax (5%)</span>
                    <span style={{ color: 'var(--ink)', fontWeight: 500 }}>GH₵{tax.toFixed(2)}</span>
                  </div>

                  <div style={{
                    borderTop: '1px solid var(--line)',
                    paddingTop: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '18px',
                    fontWeight: 700,
                    color: 'var(--ink)'
                  }}>
                    <span>Total</span>
                    <span style={{ color: 'var(--highlight)' }}>GH₵{total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Promo Code Box */}
                <form onSubmit={handleApplyPromo} style={{ marginBottom: '20px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="Promo code (e.g. SAVE10)"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '10px 12px',
                        border: '1px solid var(--line)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '13px',
                        textTransform: 'uppercase',
                        outline: 'none'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--highlight)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--line)'}
                    />
                    <button
                      type="submit"
                      style={{
                        padding: '0 16px',
                        background: '#ffffff',
                        border: '1px solid var(--line)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        color: 'var(--ink)'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = 'var(--surface-alt)'
                        e.target.style.borderColor = 'var(--ink)'
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = '#ffffff'
                        e.target.style.borderColor = 'var(--line)'
                      }}
                    >
                      Apply
                    </button>
                  </div>
                  {promoMessage && (
                    <div style={{
                      fontSize: '12px',
                      marginTop: '6px',
                      color: promoDiscount > 0 ? 'var(--accent-sage)' : '#ef4444',
                      fontWeight: 500
                    }}>
                      {promoMessage}
                    </div>
                  )}
                </form>

                {/* Proceed to Checkout Trigger (Opens Slide) */}
                <button
                  onClick={() => setIsCheckoutOpen(true)}
                  style={{
                    width: '100%',
                    padding: '14px',
                    background: 'var(--acc)',
                    color: '#ffffff',
                    border: '1px solid var(--acc)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: 'var(--shadow-md)',
                    transition: 'var(--transition)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'var(--highlight)'
                    e.target.style.borderColor = 'var(--highlight)'
                    e.target.style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'var(--acc)'
                    e.target.style.borderColor = 'var(--acc)'
                    e.target.style.transform = 'translateY(0)'
                  }}
                >
                  <span>Proceed to Checkout</span>
                  <span>→</span>
                </button>

                {/* Trust Badges */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  marginTop: '20px',
                  paddingTop: '16px',
                  borderTop: '1px solid var(--line)',
                  fontSize: '12px',
                  color: 'var(--mute)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ color: 'var(--accent-sage)' }}>✓</span> 30-Day Hassle-Free Returns
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ color: 'var(--accent-sage)' }}>✓</span> 2-Year Manufacturer Warranty
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ color: 'var(--accent-sage)' }}>🔒</span> 256-Bit SSL Encrypted Checkout
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ========================================================
          CHECKOUT SLIDE OVER DRAWER
          ======================================================== */}
      {/* Backdrop */}
      <div
        className={`checkout-backdrop ${isCheckoutOpen ? 'open' : ''}`}
        onClick={() => !isSubmitting && setIsCheckoutOpen(false)}
      />

      {/* Slide Panel */}
      <div className={`checkout-slide-panel ${isCheckoutOpen ? 'open' : ''}`}>
        {/* Slide Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--line)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#ffffff'
        }}>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 700, margin: 0, color: 'var(--ink)' }}>
              Express Checkout
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--mute)' }}>
              {totalItemsCount} item{totalItemsCount === 1 ? '' : 's'} • Total: <b style={{ color: 'var(--highlight)' }}>GH₵{total.toFixed(2)}</b>
            </p>
          </div>
          <button
            onClick={() => setIsCheckoutOpen(false)}
            aria-label="Close checkout slide"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              border: '1px solid var(--line)',
              background: '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              color: 'var(--ink)',
              transition: 'var(--transition)'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'var(--surface-alt)'
              e.target.style.color = 'var(--highlight)'
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#ffffff'
              e.target.style.color = 'var(--ink)'
            }}
          >
            ✕
          </button>
        </div>

        {/* Slide Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {orderComplete ? (
            /* Order Success State with Customer & Product Image Details */
            <div style={{ padding: '20px 0' }}>
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'var(--accent-sage-light)',
                  color: 'var(--accent-sage)',
                  fontSize: '30px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  border: '2px solid var(--accent-sage)'
                }}>
                  ✓
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 6px', color: 'var(--ink)' }}>
                  Order Confirmed!
                </h3>
                <p style={{ color: 'var(--highlight)', fontWeight: 700, fontSize: '15px', margin: '0 0 8px' }}>
                  Order #{orderComplete.id}
                </p>
                <p style={{ color: 'var(--mute)', fontSize: '12px', margin: 0 }}>
                  Placed on {orderComplete.date}
                </p>
              </div>

              {/* Customer & Shipping Summary Card */}
              <div style={{
                background: 'var(--surface)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                marginBottom: '20px',
                border: '1px solid var(--line)',
                fontSize: '12px'
              }}>
                <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--ink)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Customer &amp; Delivery Details
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--mute)' }}>Customer:</span>
                    <b style={{ color: 'var(--ink)' }}>{orderComplete.customer?.fullName}</b>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--mute)' }}>Email:</span>
                    <span>{orderComplete.customer?.email}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--mute)' }}>Phone:</span>
                    <span>{orderComplete.customer?.phone}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--mute)' }}>Delivery Address:</span>
                    <span style={{ textAlign: 'right', maxWidth: '200px' }}>
                      {orderComplete.customer?.address}, {orderComplete.customer?.city}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '6px', borderTop: '1px dashed var(--line)' }}>
                    <span style={{ color: 'var(--mute)' }}>Payment Method:</span>
                    <b>
                      {orderComplete.payment?.method === 'momo'
                        ? `MoMo (${orderComplete.payment?.momoNetwork || 'MTN'} - ${orderComplete.payment?.momoNumber || ''})`
                        : orderComplete.payment?.method === 'card'
                          ? `Card (•••• ${orderComplete.payment?.cardLast4 || '4242'})`
                          : 'Cash on Delivery'}
                    </b>
                  </div>
                </div>
              </div>

              {/* Purchased Products with Images */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--ink)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Ordered Items ({orderComplete.items?.length || 0})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {orderComplete.items?.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '10px 12px',
                        background: '#ffffff',
                        border: '1px solid var(--line)',
                        borderRadius: 'var(--radius-sm)'
                      }}
                    >
                      {/* Product Image Thumbnail */}
                      <div style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--surface)',
                        border: '1px solid var(--line)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        flexShrink: 0
                      }}>
                        <RenderImage src={item.image} alt={item.name} style={{ transform: 'scale(0.6)' }} />
                      </div>

                      {/* Product Details */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.name}
                        </div>
                        <div style={{ display: 'flex', gap: '6px', marginTop: '3px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '10px', fontWeight: 700, background: 'var(--highlight-light)', color: 'var(--highlight)', padding: '1px 6px', borderRadius: '3px' }}>
                            Size: {item.size}
                          </span>
                          <span style={{ fontSize: '10px', fontWeight: 600, background: 'var(--surface)', border: '1px solid var(--line)', padding: '1px 6px', borderRadius: '3px', color: 'var(--ink)' }}>
                            Color: {item.color}
                          </span>
                          <span style={{ fontSize: '10px', color: 'var(--mute)' }}>
                            Qty: {item.quantity}
                          </span>
                        </div>
                      </div>

                      {/* Item Total */}
                      <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--highlight)', textAlign: 'right' }}>
                        GH₵{(item.itemTotal || (item.price * item.quantity)).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Total Breakdown */}
              <div style={{
                background: 'var(--surface)',
                borderRadius: 'var(--radius-md)',
                padding: '14px 16px',
                border: '1px solid var(--line)',
                fontSize: '13px',
                marginBottom: '24px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: 'var(--mute)' }}>
                  <span>Subtotal:</span>
                  <span>GH₵{orderComplete.subtotal?.toFixed(2) || '0.00'}</span>
                </div>
                {orderComplete.discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: 'var(--accent-sage)' }}>
                    <span>Discount:</span>
                    <span>-GH₵{orderComplete.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: 'var(--mute)' }}>
                  <span>Shipping:</span>
                  <span>{orderComplete.shippingCost === 0 ? 'FREE' : `GH₵${orderComplete.shippingCost?.toFixed(2)}`}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: 'var(--mute)' }}>
                  <span>Tax (5%):</span>
                  <span>GH₵{orderComplete.tax?.toFixed(2) || '0.00'}</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: '8px',
                  borderTop: '1px solid var(--line)',
                  fontSize: '15px',
                  fontWeight: 700,
                  color: 'var(--ink)'
                }}>
                  <span>Total Paid:</span>
                  <span style={{ color: 'var(--highlight)' }}>GH₵{orderComplete.total?.toFixed(2)}</span>
                </div>
              </div>

              <Link
                to="/shop"
                onClick={() => {
                  setIsCheckoutOpen(false)
                  setOrderComplete(null)
                }}
                className="btn"
                style={{ width: '100%', textAlign: 'center', padding: '14px', display: 'block' }}
              >
                Continue Shopping →
              </Link>
            </div>
          ) : (
            /* Checkout Form */
            <form onSubmit={handlePlaceOrder} id="checkout-form">
              {/* Step 1: Contact Information */}
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, margin: '0 0 12px', color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'var(--ink)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px' }}>1</span>
                  Contact Information
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="checkout-input"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="checkout-input"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone Number"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="checkout-input"
                  />
                </div>
              </div>

              {/* Step 2: Shipping Address */}
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, margin: '0 0 12px', color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'var(--ink)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px' }}>2</span>
                  Delivery Address
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <input
                    type="text"
                    required
                    placeholder="Street Address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="checkout-input"
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="checkout-input"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Postal Code"
                      value={formData.postalCode}
                      onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                      className="checkout-input"
                    />
                  </div>
                </div>
              </div>

              {/* Step 3: Shipping Method */}
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, margin: '0 0 12px', color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'var(--ink)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px' }}>3</span>
                  Shipping Speed
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: shippingMethod === 'standard' ? '2px solid var(--highlight)' : '1px solid var(--line)',
                    background: shippingMethod === 'standard' ? 'var(--highlight-light)' : '#ffffff',
                    cursor: 'pointer'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingMethod === 'standard'}
                        onChange={() => setShippingMethod('standard')}
                      />
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 600 }}>Standard Delivery</div>
                        <div style={{ fontSize: '11px', color: 'var(--mute)' }}>3–5 business days</div>
                      </div>
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: subtotal >= 300 ? 'var(--accent-sage)' : 'var(--ink)' }}>
                      {subtotal >= 300 ? 'FREE' : 'GH₵20.00'}
                    </span>
                  </label>

                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: shippingMethod === 'express' ? '2px solid var(--highlight)' : '1px solid var(--line)',
                    background: shippingMethod === 'express' ? 'var(--highlight-light)' : '#ffffff',
                    cursor: 'pointer'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingMethod === 'express'}
                        onChange={() => setShippingMethod('express')}
                      />
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 600 }}>Express Priority</div>
                        <div style={{ fontSize: '11px', color: 'var(--mute)' }}>1–2 business days</div>
                      </div>
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: 600 }}>GH₵35.00</span>
                  </label>
                </div>
              </div>

              {/* Step 4: Payment Method */}
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, margin: '0 0 12px', color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'var(--ink)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px' }}>4</span>
                  Payment Method
                </h4>

                {/* Tabs */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '14px' }}>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    style={{
                      padding: '8px 4px',
                      borderRadius: 'var(--radius-sm)',
                      border: paymentMethod === 'card' ? '2px solid var(--highlight)' : '1px solid var(--line)',
                      background: paymentMethod === 'card' ? 'var(--highlight-light)' : '#ffffff',
                      color: paymentMethod === 'card' ? 'var(--highlight)' : 'var(--ink)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    💳 Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('momo')}
                    style={{
                      padding: '8px 4px',
                      borderRadius: 'var(--radius-sm)',
                      border: paymentMethod === 'momo' ? '2px solid var(--highlight)' : '1px solid var(--line)',
                      background: paymentMethod === 'momo' ? 'var(--highlight-light)' : '#ffffff',
                      color: paymentMethod === 'momo' ? 'var(--highlight)' : 'var(--ink)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    📱 MoMo
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    style={{
                      padding: '8px 4px',
                      borderRadius: 'var(--radius-sm)',
                      border: paymentMethod === 'cod' ? '2px solid var(--highlight)' : '1px solid var(--line)',
                      background: paymentMethod === 'cod' ? 'var(--highlight-light)' : '#ffffff',
                      color: paymentMethod === 'cod' ? 'var(--highlight)' : 'var(--ink)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    💵 Cash
                  </button>
                </div>

                {paymentMethod === 'card' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <input
                      type="text"
                      required
                      placeholder="Card Number"
                      value={formData.cardNumber}
                      onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
                      className="checkout-input"
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <input
                        type="text"
                        required
                        placeholder="MM / YY"
                        value={formData.cardExpiry}
                        onChange={(e) => setFormData({ ...formData, cardExpiry: e.target.value })}
                        className="checkout-input"
                      />
                      <input
                        type="text"
                        required
                        placeholder="CVC"
                        value={formData.cardCvc}
                        onChange={(e) => setFormData({ ...formData, cardCvc: e.target.value })}
                        className="checkout-input"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'momo' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <select
                      value={formData.momoNetwork}
                      onChange={(e) => setFormData({ ...formData, momoNetwork: e.target.value })}
                      className="checkout-input"
                      style={{ cursor: 'pointer' }}
                    >
                      <option value="MTN">MTN Mobile Money</option>
                      <option value="Telecel">Telecel Cash</option>
                      <option value="AirtelTigo">AT Money</option>
                    </select>
                    <input
                      type="tel"
                      required
                      placeholder="Mobile Money Number"
                      value={formData.momoNumber}
                      onChange={(e) => setFormData({ ...formData, momoNumber: e.target.value })}
                      className="checkout-input"
                    />
                  </div>
                )}

                {paymentMethod === 'cod' && (
                  <div style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--surface)',
                    border: '1px solid var(--line)',
                    fontSize: '12px',
                    color: 'var(--mute)',
                    lineHeight: 1.5
                  }}>
                    Pay in cash or mobile transfer when your garments are safely delivered and tried on.
                  </div>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Slide Footer with Order Submit */}
        {!orderComplete && (
          <div style={{
            padding: '20px 24px',
            borderTop: '1px solid var(--line)',
            background: '#ffffff'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', fontSize: '15px' }}>
              <span style={{ color: 'var(--mute)' }}>Amount Due:</span>
              <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--highlight)' }}>
                GH₵{total.toFixed(2)}
              </span>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={isSubmitting}
              style={{
                width: '100%',
                padding: '14px',
                background: isSubmitting ? 'var(--mute)' : 'var(--acc)',
                color: '#ffffff',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                fontSize: '14px',
                fontWeight: 600,
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                boxShadow: 'var(--shadow-md)',
                transition: 'var(--transition)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting) {
                  e.target.style.background = 'var(--highlight)'
                }
              }}
              onMouseLeave={(e) => {
                if (!isSubmitting) {
                  e.target.style.background = 'var(--acc)'
                }
              }}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner-dot">●</span> Processing Order...
                </>
              ) : (
                <>
                  🔒 Place Order • GH₵{total.toFixed(2)}
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

