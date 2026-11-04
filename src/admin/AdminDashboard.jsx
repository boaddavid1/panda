import { useState, useEffect } from 'react'
import { getStoredProducts, fetchProductsFromDB } from '../data/products'
import { getStoredOrders, fetchOrdersFromDB, updateOrderStatus, deleteOrder } from '../data/ordersStore'
import RenderImage from '../components/RenderImage'
import { Link } from 'react-router-dom'

export default function AdminDashboard() {
  const [productList, setProductList] = useState(getStoredProducts())
  const [orders, setOrders] = useState(getStoredOrders())
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [viewMode, setViewMode] = useState('cards') // 'cards' (default) or 'table'

  // Synchronize orders and products live with MySQL database
  useEffect(() => {
    fetchProductsFromDB().then(data => {
      if (Array.isArray(data) && data.length > 0) setProductList(data)
    })
    fetchOrdersFromDB().then(data => {
      if (Array.isArray(data)) setOrders(data)
    })

    const handleUpdate = () => {
      setProductList(getStoredProducts())
      setOrders(getStoredOrders())
    }
    window.addEventListener('products_updated', handleUpdate)
    window.addEventListener('orders_updated', handleUpdate)
    window.addEventListener('storage', handleUpdate)
    return () => {
      window.removeEventListener('products_updated', handleUpdate)
      window.removeEventListener('orders_updated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [])

  // Keep selectedOrder in sync when orders list changes
  useEffect(() => {
    if (selectedOrder) {
      const refreshed = orders.find(o => o.id === selectedOrder.id)
      if (refreshed) {
        setSelectedOrder(refreshed)
      }
    }
  }, [orders, selectedOrder])

  // Key performance metrics
  const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0)
  const uniqueCustomerEmails = new Set(orders.map(o => o.customer?.email || o.customer?.phone).filter(Boolean))

  const stats = [
    { label: 'Total Products', value: productList.length, color: '#3b5998', bg: '#eff4fa', icon: '📦' },
    { label: 'Total Orders', value: orders.length, color: '#2d6a4f', bg: '#eff7f2', icon: '🛒' },
    { label: 'Total Revenue', value: `GH₵${totalRevenue.toFixed(2)}`, color: '#d97706', bg: '#fef7ee', icon: '💳' },
    { label: 'Active Customers', value: uniqueCustomerEmails.size, color: '#c85a32', bg: '#fdf3ee', icon: '👥' }
  ]

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Delivered':
        return { background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0' }
      case 'Processing':
        return { background: '#fffbeb', color: '#92400e', border: '1px solid #fde68a' }
      case 'Shipped':
        return { background: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe' }
      case 'Cancelled':
        return { background: '#f3f4f6', color: '#4b5563', border: '1px solid #e5e7eb' }
      case 'Pending':
      default:
        return { background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' }
    }
  }

  const handleStatusChange = (orderId, newStatus) => {
    const updated = updateOrderStatus(orderId, newStatus)
    setOrders(updated)
  }

  const handleDelete = (orderId) => {
    if (confirm(`Are you sure you want to delete order #${orderId}?`)) {
      const updated = deleteOrder(orderId)
      setOrders(updated)
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(null)
      }
    }
  }

  // Filter orders by search & status tab
  const filteredOrders = orders.filter(order => {
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter
    const q = searchQuery.toLowerCase().trim()
    if (!q) return matchesStatus

    const matchesQuery = (
      order.id.toLowerCase().includes(q) ||
      order.customer?.fullName?.toLowerCase().includes(q) ||
      order.customer?.email?.toLowerCase().includes(q) ||
      order.customer?.phone?.toLowerCase().includes(q) ||
      order.customer?.city?.toLowerCase().includes(q) ||
      (order.items || []).some(item => item.name?.toLowerCase().includes(q) || item.sku?.toLowerCase().includes(q))
    )
    return matchesStatus && matchesQuery
  })

  return (
    <div>
      {/* Header */}
      <div className="admin-header-flex" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, margin: 0, color: 'var(--ink)' }}>Store Overview &amp; Orders</h1>
          <p style={{ color: 'var(--mute)', margin: '4px 0 0', fontSize: '13px' }}>
            Track customer orders with full buyer info, shipping address, and garment image breakdowns.
          </p>
        </div>
        <Link to="/admin/products" className="btn" style={{ padding: '10px 20px', fontSize: '13px' }}>
          Manage Products →
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="admin-stats-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
        marginBottom: '32px'
      }}>
        {stats.map((stat, index) => (
          <div
            key={index}
            className="admin-stat-card"
            style={{
              background: '#ffffff',
              padding: '20px 22px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--line)',
              boxShadow: 'var(--shadow-sm)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ color: 'var(--mute)', fontSize: '12px', fontWeight: 600 }}>{stat.label}</span>
              <span style={{
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                background: stat.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px'
              }}>
                {stat.icon}
              </span>
            </div>
            <div className="admin-stat-value" style={{ fontSize: '26px', fontWeight: 700, color: stat.color }}>{stat.value}</div>
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '3px',
              background: stat.color
            }} />
          </div>
        ))}
      </div>

      {/* Orders Management Section */}
      <div style={{
        background: '#ffffff',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--line)',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden'
      }}>
        {/* Table Toolbar: Filter Tabs & Search */}
        <div className="admin-toolbar-flex" style={{
          padding: '18px 20px',
          borderBottom: '1px solid var(--line)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px'
        }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 700, margin: 0, color: 'var(--ink)' }}>
              Customer Orders ({filteredOrders.length})
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--mute)' }}>
              Every order captures complete customer details and ordered garments with their view images.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', width: '100%', maxWidth: '600px', justifyContent: 'flex-end' }}>
            {/* Search Input */}
            <div className="admin-search-wrap" style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
              <input
                type="text"
                placeholder="Search ID, customer, phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 30px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--line)',
                  fontSize: '12px',
                  outline: 'none',
                  background: 'var(--surface)',
                  boxSizing: 'border-box'
                }}
              />
              <span style={{ position: 'absolute', left: '10px', top: '8px', fontSize: '12px', color: 'var(--mute)' }}>
                🔍
              </span>
            </div>

            {/* Status Filter Tabs */}
            <div className="admin-status-tabs" style={{ display: 'flex', background: 'var(--surface)', padding: '3px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--line)' }}>
              {['All', 'Processing', 'Shipped', 'Delivered', 'Pending'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '4px',
                    border: 'none',
                    background: statusFilter === st ? '#ffffff' : 'transparent',
                    color: statusFilter === st ? 'var(--ink)' : 'var(--mute)',
                    fontSize: '11px',
                    fontWeight: statusFilter === st ? 700 : 500,
                    cursor: 'pointer',
                    boxShadow: statusFilter === st ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                    transition: 'var(--transition)'
                  }}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* View Mode Switcher: Cards (default) vs Table */}
            <div style={{ display: 'inline-flex', background: 'var(--surface)', padding: '3px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--line)' }}>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                title="Card View (Default)"
                style={{
                  padding: '5px 9px',
                  borderRadius: '4px',
                  border: 'none',
                  background: viewMode === 'cards' ? '#ffffff' : 'transparent',
                  color: viewMode === 'cards' ? 'var(--ink)' : 'var(--mute)',
                  fontSize: '11px',
                  fontWeight: viewMode === 'cards' ? 700 : 500,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  boxShadow: viewMode === 'cards' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                  transition: 'var(--transition)'
                }}
              >
                <span>⊞</span> Cards
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                title="Table View"
                style={{
                  padding: '5px 9px',
                  borderRadius: '4px',
                  border: 'none',
                  background: viewMode === 'table' ? '#ffffff' : 'transparent',
                  color: viewMode === 'table' ? 'var(--ink)' : 'var(--mute)',
                  fontSize: '11px',
                  fontWeight: viewMode === 'table' ? 700 : 500,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  boxShadow: viewMode === 'table' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                  transition: 'var(--transition)'
                }}
              >
                <span>☰</span> Table
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================
            1. CARD STYLE VIEW (DEFAULT & RESPONSIVE ACROSS ALL SCREENS)
            ======================================================== */}
        {viewMode === 'cards' && (
          <div className="admin-orders-cards-grid">
            {filteredOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--mute)', gridColumn: '1 / -1' }}>
                <div style={{ fontSize: '36px', marginBottom: '10px' }}>📦</div>
                <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--ink)' }}>No orders match your filter</div>
                <div style={{ fontSize: '12px', marginTop: '4px' }}>Try clearing the search query or switching status tabs.</div>
              </div>
            ) : (
              filteredOrders.map((order) => {
                const itemsCount = (order.items || []).reduce((sum, item) => sum + (item.quantity || 1), 0)
                const customerInitials = (order.customer?.fullName || 'GC')
                  .split(' ')
                  .filter(Boolean)
                  .map(n => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()

                return (
                  <div
                    key={order.id}
                    className="admin-order-card"
                    onClick={() => setSelectedOrder(order)}
                  >
                    {/* 1. Header: Order ID + Date + Shipping Badge + Status Dropdown */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 800, fontSize: '15px', color: 'var(--ink)' }}>
                            #{order.id}
                          </span>
                          <span style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            background: order.shipping?.method === 'express' ? 'var(--highlight-light)' : 'var(--surface)',
                            color: order.shipping?.method === 'express' ? 'var(--highlight)' : 'var(--ink)',
                            padding: '2px 7px',
                            borderRadius: '4px',
                            border: '1px solid var(--line)'
                          }}>
                            {order.shipping?.method === 'express' ? '⚡ Express' : '🚚 Standard'}
                          </span>
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--mute)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span>📅</span> {order.date}
                        </div>
                      </div>

                      <div onClick={(e) => e.stopPropagation()}>
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          title="Update order status"
                          style={{
                            padding: '5px 12px',
                            borderRadius: '16px',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            outline: 'none',
                            ...getStatusStyle(order.status)
                          }}
                        >
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Pending">Pending</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>

                    {/* 2. Customer Information Panel */}
                    <div style={{
                      background: 'var(--surface)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--line)',
                      padding: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                          <div style={{
                            width: '30px',
                            height: '30px',
                            borderRadius: '50%',
                            background: 'var(--highlight)',
                            color: '#ffffff',
                            fontSize: '11px',
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}>
                            {customerInitials}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {order.customer?.fullName || 'Guest Customer'}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--mute)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {order.customer?.email}
                            </div>
                          </div>
                        </div>
                        <span style={{ fontSize: '11px', color: 'var(--mute)', fontWeight: 500, flexShrink: 0 }}>
                          📍 {order.customer?.city || 'Accra'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed var(--line)', paddingTop: '6px', marginTop: '2px', fontSize: '11px' }}>
                        <a
                          href={`tel:${order.customer?.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: 'var(--highlight)',
                            fontWeight: 600,
                            textDecoration: 'none'
                          }}
                          title="Call customer"
                        >
                          <span>📞</span> {order.customer?.phone || 'No phone'}
                        </a>
                        <span style={{ color: 'var(--mute)', fontSize: '10px', maxWidth: '160px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {order.customer?.address || 'Ghana'}
                        </span>
                      </div>
                    </div>

                    {/* 3. Ordered Garments Showcase */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', fontWeight: 600, color: 'var(--mute)' }}>
                        <span style={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}>Ordered Items ({itemsCount})</span>
                        <span style={{ color: 'var(--ink)', fontWeight: 700 }}>{(order.items || []).length} style{((order.items || []).length) !== 1 ? 's' : ''}</span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {(order.items || []).slice(0, 2).map((item, idx) => (
                          <div
                            key={idx}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              padding: '6px 8px',
                              background: '#ffffff',
                              borderRadius: 'var(--radius-sm)',
                              border: '1px solid var(--line)'
                            }}
                          >
                            <div style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '4px',
                              background: '#ffffff',
                              border: '1px solid var(--line)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              overflow: 'hidden',
                              flexShrink: 0
                            }}>
                              <RenderImage src={item.image} alt={item.name} style={{ transform: 'scale(0.52)' }} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {item.name}
                              </div>
                              <div style={{ fontSize: '10px', color: 'var(--mute)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                                <span style={{ fontWeight: 700, color: 'var(--ink)', background: 'var(--surface)', padding: '1px 4px', borderRadius: '2px', border: '1px solid var(--line)' }}>
                                  {item.size}
                                </span>
                                <span>•</span>
                                <span>{item.color}</span>
                                <span>•</span>
                                <span style={{ fontWeight: 600 }}>Qty: {item.quantity}</span>
                              </div>
                            </div>
                            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)', flexShrink: 0 }}>
                              GH₵{(item.itemTotal || (Number(item.price || 0) * item.quantity)).toFixed(2)}
                            </div>
                          </div>
                        ))}

                        {(order.items || []).length > 2 && (
                          <div style={{
                            fontSize: '11px',
                            fontWeight: 600,
                            color: 'var(--highlight)',
                            textAlign: 'center',
                            padding: '5px',
                            background: 'var(--surface)',
                            borderRadius: '4px',
                            border: '1px dashed var(--line)'
                          }}>
                            + {(order.items || []).length - 2} more garment{((order.items || []).length - 2) > 1 ? 's' : ''}...
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 4. Card Bottom: Total, Payment Method & Actions */}
                    <div style={{
                      marginTop: 'auto',
                      paddingTop: '12px',
                      borderTop: '1px solid var(--line)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <div>
                        <div style={{ fontSize: '10px', color: 'var(--mute)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>
                          Total Amount
                        </div>
                        <div style={{ fontSize: '17px', fontWeight: 800, color: 'var(--highlight)' }}>
                          GH₵{Number(order.total || 0).toFixed(2)}
                        </div>
                        <div style={{ fontSize: '10px', color: 'var(--mute)', marginTop: '2px' }}>
                          {order.payment?.method === 'momo' ? `📱 MoMo (${order.payment?.momoNetwork || 'MTN'})` :
                            order.payment?.method === 'card' ? `💳 Card (•••• ${order.payment?.cardLast4 || '4242'})` :
                              '💵 Cash on Delivery'}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedOrder(order)
                          }}
                          title="View Order Details & Receipt"
                          style={{
                            padding: '7px 14px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--line)',
                            background: 'var(--ink)',
                            color: '#ffffff',
                            fontSize: '12px',
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            cursor: 'pointer',
                            transition: 'var(--transition)'
                          }}
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDelete(order.id)
                          }}
                          title="Delete Order"
                          aria-label="Delete Order"
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid #fee2e2',
                            background: '#fef2f2',
                            color: '#dc2626',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'var(--transition)'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#fee2e2'
                            e.currentTarget.style.borderColor = '#fca5a5'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#fef2f2'
                            e.currentTarget.style.borderColor = '#fee2e2'
                          }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            <line x1="10" y1="11" x2="10" y2="17" />
                            <line x1="14" y1="11" x2="14" y2="17" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        )}

        {/* ========================================================
            2. TABLE VIEW (ALTERNATIVE ACCESSIBLE VIA TOGGLE)
            ======================================================== */}
        {viewMode === 'table' && (
          <>
            <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <table className="admin-desktop-table">
                <thead>
                  <tr style={{ background: 'var(--surface)', borderBottom: '1px solid var(--line)' }}>
                    <th style={{ padding: '14px 20px', fontWeight: 600, fontSize: '11px', color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Order ID &amp; Date</th>
                    <th style={{ padding: '14px 20px', fontWeight: 600, fontSize: '11px', color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Customer Details</th>
                    <th style={{ padding: '14px 20px', fontWeight: 600, fontSize: '11px', color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Products &amp; Images</th>
                    <th style={{ padding: '14px 20px', fontWeight: 600, fontSize: '11px', color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Amount</th>
                    <th style={{ padding: '14px 20px', fontWeight: 600, fontSize: '11px', color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                    <th style={{ padding: '14px 20px', textAlign: 'right', fontWeight: 600, fontSize: '11px', color: 'var(--mute)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--mute)' }}>
                        <div style={{ fontSize: '32px', marginBottom: '8px' }}>📦</div>
                        <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--ink)' }}>No orders match your filter</div>
                        <div style={{ fontSize: '12px', marginTop: '4px' }}>Try clearing the search or switching status tabs.</div>
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const itemsCount = (order.items || []).reduce((sum, item) => sum + (item.quantity || 1), 0)

                      return (
                        <tr
                          key={order.id}
                          style={{ borderBottom: '1px solid var(--line)', cursor: 'pointer', transition: 'background 0.15s ease' }}
                          onMouseEnter={(e) => e.currentTarget.style.background = '#fafbfc'}
                          onMouseLeave={(e) => e.currentTarget.style.background = '#ffffff'}
                          onClick={() => setSelectedOrder(order)}
                        >
                          {/* Order ID & Date */}
                          <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                            <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--ink)' }}>
                              #{order.id}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--mute)', marginTop: '4px' }}>
                              {order.date}
                            </div>
                            <div style={{ marginTop: '6px' }}>
                              <span style={{
                                fontSize: '10px',
                                fontWeight: 600,
                                background: order.shipping?.method === 'express' ? 'var(--highlight-light)' : 'var(--surface)',
                                color: order.shipping?.method === 'express' ? 'var(--highlight)' : 'var(--ink)',
                                padding: '2px 6px',
                                borderRadius: '3px',
                                border: '1px solid var(--line)'
                              }}>
                                {order.shipping?.method === 'express' ? '⚡ Express' : '🚚 Standard'}
                              </span>
                            </div>
                          </td>

                          {/* Customer Details */}
                          <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                            <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--ink)' }}>
                              {order.customer?.fullName || 'Guest Customer'}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--mute)', marginTop: '2px' }}>
                              {order.customer?.email}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--ink)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <span>📞</span> {order.customer?.phone || 'No phone'}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--mute)', marginTop: '2px' }}>
                              📍 {order.customer?.city || 'Accra'}, Ghana
                            </div>
                          </td>

                          {/* Products & Images */}
                          <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                              <div style={{ display: 'flex', gap: '4px' }}>
                                {(order.items || []).slice(0, 3).map((item, idx) => (
                                  <div
                                    key={idx}
                                    title={`${item.name} (${item.size} / ${item.color}) × ${item.quantity}`}
                                    style={{
                                      width: '42px',
                                      height: '42px',
                                      borderRadius: '6px',
                                      background: '#ffffff',
                                      border: '1px solid var(--line)',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      overflow: 'hidden',
                                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                                      flexShrink: 0
                                    }}
                                  >
                                    <RenderImage src={item.image} alt={item.name} style={{ transform: 'scale(0.55)' }} />
                                  </div>
                                ))}
                                {(order.items || []).length > 3 && (
                                  <div style={{
                                    width: '42px',
                                    height: '42px',
                                    borderRadius: '6px',
                                    background: 'var(--surface)',
                                    border: '1px dashed var(--line)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    color: 'var(--mute)'
                                  }}>
                                    +{(order.items || []).length - 3}
                                  </div>
                                )}
                              </div>
                              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--mute)' }}>
                                {itemsCount} garment{itemsCount !== 1 ? 's' : ''}
                              </span>
                            </div>

                            <div style={{ fontSize: '11px', color: 'var(--mute)', maxWidth: '280px', lineHeight: 1.4 }}>
                              {(order.items || []).slice(0, 2).map((it, i) => (
                                <div key={i} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  • {it.name} <span style={{ color: 'var(--ink)', fontWeight: 600 }}>({it.size}/{it.color})</span> × {it.quantity}
                                </div>
                              ))}
                              {(order.items || []).length > 2 && (
                                <div style={{ color: 'var(--highlight)', fontSize: '10px', fontWeight: 600 }}>
                                  + {(order.items || []).length - 2} more item(s)...
                                </div>
                              )}
                            </div>
                          </td>

                          {/* Total Amount & Payment Badge */}
                          <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                            <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--highlight)' }}>
                              GH₵{Number(order.total || 0).toFixed(2)}
                            </div>
                            <div style={{ marginTop: '4px' }}>
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '10px',
                                fontWeight: 600,
                                padding: '2px 6px',
                                borderRadius: '4px',
                                background: '#ffffff',
                                border: '1px solid var(--line)',
                                color: 'var(--ink)'
                              }}>
                                {order.payment?.method === 'momo' ? `📱 MoMo (${order.payment?.momoNetwork || 'MTN'})` :
                                  order.payment?.method === 'card' ? `💳 Card (•••• ${order.payment?.cardLast4 || '4242'})` :
                                    '💵 Cash on Delivery'}
                              </span>
                            </div>
                          </td>

                          {/* Status Dropdown */}
                          <td style={{ padding: '16px 20px', verticalAlign: 'top' }} onClick={(e) => e.stopPropagation()}>
                            <select
                              value={order.status}
                              onChange={(e) => handleStatusChange(order.id, e.target.value)}
                              style={{
                                padding: '4px 10px',
                                borderRadius: '16px',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                outline: 'none',
                                ...getStatusStyle(order.status)
                              }}
                            >
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Pending">Pending</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>

                          {/* Actions */}
                          <td style={{ padding: '16px 20px', textAlign: 'right', verticalAlign: 'top' }} onClick={(e) => e.stopPropagation()}>
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(order)}
                                title="View Details"
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: 'var(--radius-sm)',
                                  border: '1px solid var(--line)',
                                  background: '#ffffff',
                                  color: 'var(--ink)',
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  transition: 'var(--transition)'
                                }}
                              >
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                  <circle cx="12" cy="12" r="3" />
                                </svg>
                                Details
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(order.id)}
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: 'var(--radius-sm)',
                                  border: '1px solid #fee2e2',
                                  background: '#fef2f2',
                                  color: '#dc2626',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer'
                                }}
                                title="Delete order"
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="3 6 5 6 21 6" />
                                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Fallback Cards when on mobile and table is toggled */}
            <div className="admin-mobile-cards">
              {filteredOrders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--mute)' }}>
                  <div style={{ fontSize: '28px', marginBottom: '8px' }}>📦</div>
                  <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--ink)' }}>No orders match your filter</div>
                  <div style={{ fontSize: '12px', marginTop: '4px' }}>Try clearing the search or status tab.</div>
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const itemsCount = (order.items || []).reduce((sum, item) => sum + (item.quantity || 1), 0)

                  return (
                    <div
                      key={order.id}
                      className="admin-card-item"
                      onClick={() => setSelectedOrder(order)}
                      style={{ cursor: 'pointer' }}
                    >
                      {/* Card Top: Order ID + Status + Date */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--ink)' }}>
                            #{order.id}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--mute)', marginTop: '2px' }}>
                            {order.date}
                          </div>
                        </div>
                        <div onClick={(e) => e.stopPropagation()}>
                          <select
                            value={order.status}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            style={{
                              padding: '4px 8px',
                              borderRadius: '12px',
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              outline: 'none',
                              ...getStatusStyle(order.status)
                            }}
                          >
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Pending">Pending</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>

                      {/* Customer Information Block */}
                      <div style={{
                        background: 'var(--surface)',
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--line)',
                        fontSize: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <b style={{ color: 'var(--ink)', fontSize: '13px' }}>{order.customer?.fullName || 'Guest Customer'}</b>
                          <span style={{ fontSize: '11px', color: 'var(--mute)' }}>📍 {order.customer?.city || 'Accra'}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mute)', fontSize: '11px', flexWrap: 'wrap', gap: '4px' }}>
                          <span>{order.customer?.email}</span>
                          <a
                            href={`tel:${order.customer?.phone}`}
                            onClick={(e) => e.stopPropagation()}
                            style={{ color: 'var(--highlight)', fontWeight: 600, textDecoration: 'underline' }}
                          >
                            📞 {order.customer?.phone}
                          </a>
                        </div>
                      </div>

                      {/* Products Thumbnails & Summary */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                          {(order.items || []).slice(0, 3).map((item, idx) => (
                            <div
                              key={idx}
                              style={{
                                width: '42px',
                                height: '42px',
                                borderRadius: '6px',
                                background: '#ffffff',
                                border: '1px solid var(--line)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                overflow: 'hidden',
                                padding: '2px'
                              }}
                            >
                              <RenderImage src={item.image} alt={item.name} style={{ transform: 'scale(0.55)' }} />
                            </div>
                          ))}
                          {(order.items || []).length > 3 && (
                            <div style={{
                              width: '42px',
                              height: '42px',
                              borderRadius: '6px',
                              background: 'var(--surface)',
                              border: '1px dashed var(--line)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '11px',
                              fontWeight: 700,
                              color: 'var(--mute)'
                            }}>
                              +{(order.items || []).length - 3}
                            </div>
                          )}
                        </div>

                        <div style={{ flex: 1, minWidth: 0, fontSize: '11px', color: 'var(--mute)' }}>
                          <div style={{ fontWeight: 600, color: 'var(--ink)' }}>
                            {itemsCount} garment{itemsCount !== 1 ? 's' : ''}
                          </div>
                          <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '2px' }}>
                            {(order.items || []).map(it => `${it.name} (${it.size}/${it.color})`).join(', ')}
                          </div>
                        </div>
                      </div>

                      {/* Card Bottom: Total, Payment badge, and Action */}
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingTop: '8px',
                        borderTop: '1px solid var(--line)'
                      }}>
                        <div>
                          <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--highlight)' }}>
                            GH₵{Number(order.total || 0).toFixed(2)}
                          </div>
                          <div style={{ fontSize: '10px', color: 'var(--mute)', marginTop: '2px' }}>
                            {order.payment?.method === 'momo' ? `📱 MoMo (${order.payment?.momoNetwork || 'MTN'})` :
                              order.payment?.method === 'card' ? `💳 Card` : '💵 Cash'}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDelete(order.id)
                            }}
                            style={{
                              padding: '7px 10px',
                              borderRadius: 'var(--radius-sm)',
                              border: '1px solid #fee2e2',
                              background: '#fef2f2',
                              color: '#dc2626',
                              fontSize: '12px',
                              cursor: 'pointer'
                            }}
                            title="Delete order"
                          >
                            ✕
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedOrder(order)
                            }}
                            style={{
                              padding: '7px 16px',
                              borderRadius: 'var(--radius-sm)',
                              background: 'var(--ink)',
                              color: '#ffffff',
                              border: 'none',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer'
                            }}
                          >
                            View Details →
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </>
        )}
      </div>

      {/* ========================================================
          ORDER DETAILS MODAL (MOBILE RESPONSIVE SHEET / MODAL)
          ======================================================== */}
      {selectedOrder && (
        <div
          className="admin-modal-overlay"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
            boxSizing: 'border-box'
          }}
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="admin-modal-card"
            style={{
              background: '#ffffff',
              borderRadius: 'var(--radius-lg)',
              width: '100%',
              maxWidth: '850px',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
              overflow: 'hidden'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              className="admin-modal-header"
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid var(--line)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: '#ffffff',
                flexWrap: 'wrap',
                gap: '10px'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: 700, margin: 0, color: 'var(--ink)' }}>
                    Order #{selectedOrder.id}
                  </h3>
                  <span style={{
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontSize: '10px',
                    fontWeight: 700,
                    ...getStatusStyle(selectedOrder.status)
                  }}>
                    {selectedOrder.status}
                  </span>
                </div>
                <p style={{ margin: '3px 0 0', fontSize: '11px', color: 'var(--mute)' }}>
                  Placed on <b>{selectedOrder.date}</b>
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--line)',
                    background: '#ffffff',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Pending">Pending</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

                <button
                  onClick={() => setSelectedOrder(null)}
                  aria-label="Close details"
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: '1px solid var(--line)',
                    background: '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '15px',
                    color: 'var(--mute)'
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="admin-modal-body" style={{ flex: 1, overflowY: 'auto', padding: '24px', WebkitOverflowScrolling: 'touch' }}>

              {/* 2-Column Info Grid: Customer Details & Financials */}
              <div className="admin-modal-2col" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '18px', marginBottom: '24px' }}>

                {/* Customer & Shipping Card */}
                <div style={{
                  background: 'var(--surface)',
                  borderRadius: 'var(--radius-md)',
                  padding: '16px',
                  border: '1px solid var(--line)'
                }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>👤</span> Customer &amp; Delivery Details
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--mute)' }}>Full Name:</span>
                      <b style={{ color: 'var(--ink)' }}>{selectedOrder.customer?.fullName || 'Guest'}</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--mute)' }}>Email:</span>
                      <a href={`mailto:${selectedOrder.customer?.email}`} style={{ color: 'var(--highlight)', textDecoration: 'underline' }}>
                        {selectedOrder.customer?.email}
                      </a>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--mute)' }}>Phone:</span>
                      <a href={`tel:${selectedOrder.customer?.phone}`} style={{ color: 'var(--ink)', fontWeight: 600 }}>
                        {selectedOrder.customer?.phone}
                      </a>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ color: 'var(--mute)' }}>Delivery Address:</span>
                      <span style={{ textAlign: 'right', maxWidth: '220px', fontWeight: 500 }}>
                        {selectedOrder.customer?.address}<br />
                        {selectedOrder.customer?.city}, {selectedOrder.customer?.region || 'Ghana'}
                        {selectedOrder.customer?.postalCode ? ` (${selectedOrder.customer?.postalCode})` : ''}
                      </span>
                    </div>
                    {selectedOrder.customer?.notes && (
                      <div style={{ background: '#ffffff', padding: '6px 10px', borderRadius: '4px', border: '1px solid var(--line)', fontSize: '11px', color: 'var(--mute)', marginTop: '4px' }}>
                        <b>Note:</b> {selectedOrder.customer.notes}
                      </div>
                    )}
                  </div>
                </div>

                {/* Payment & Order Summary Card */}
                <div style={{
                  background: 'var(--surface)',
                  borderRadius: 'var(--radius-md)',
                  padding: '16px',
                  border: '1px solid var(--line)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>💳</span> Payment &amp; Billing Summary
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', fontSize: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--mute)' }}>Payment Method:</span>
                        <b>
                          {selectedOrder.payment?.method === 'momo'
                            ? `📱 MoMo (${selectedOrder.payment?.momoNetwork || 'MTN'} - ${selectedOrder.payment?.momoNumber || ''})`
                            : selectedOrder.payment?.method === 'card'
                              ? `💳 Card (•••• ${selectedOrder.payment?.cardLast4 || '4242'})`
                              : '💵 Cash on Delivery'}
                        </b>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--mute)' }}>Shipping Method:</span>
                        <b>{selectedOrder.shipping?.speed || (selectedOrder.shipping?.method === 'express' ? 'Express Priority' : 'Standard Delivery')}</b>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', paddingTop: '6px', borderTop: '1px dashed var(--line)' }}>
                        <span style={{ color: 'var(--mute)' }}>Subtotal:</span>
                        <span>GH₵{Number(selectedOrder.subtotal || 0).toFixed(2)}</span>
                      </div>
                      {selectedOrder.discountAmount > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-sage)' }}>
                          <span>Discount:</span>
                          <span>-GH₵{Number(selectedOrder.discountAmount).toFixed(2)}</span>
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--mute)' }}>Shipping Fee:</span>
                        <span>{selectedOrder.shippingCost === 0 ? 'FREE' : `GH₵${Number(selectedOrder.shippingCost || 0).toFixed(2)}`}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--mute)' }}>Tax (5%):</span>
                        <span>GH₵{Number(selectedOrder.tax || 0).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{
                    marginTop: '14px',
                    paddingTop: '10px',
                    borderTop: '2px solid var(--line)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline'
                  }}>
                    <span style={{ fontWeight: 700, fontSize: '15px', color: 'var(--ink)' }}>Total Paid:</span>
                    <span style={{ fontWeight: 800, fontSize: '20px', color: 'var(--highlight)' }}>
                      GH₵{Number(selectedOrder.total || 0).toFixed(2)}
                    </span>
                  </div>
                </div>

              </div>

              {/* Purchased Garments Section (WITH FULL PRODUCT IMAGES) */}
              <div style={{
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden'
              }}>
                <div style={{
                  padding: '12px 16px',
                  background: 'var(--surface)',
                  borderBottom: '1px solid var(--line)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: 'var(--ink)' }}>
                    Purchased Garments ({selectedOrder.items?.length || 0})
                  </h4>
                  <span style={{ fontSize: '11px', color: 'var(--mute)' }}>
                    Item images &amp; variants
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {selectedOrder.items?.map((item, idx) => (
                    <div
                      key={idx}
                      className="admin-modal-product-item"
                      style={{
                        padding: '14px 16px',
                        borderBottom: idx === (selectedOrder.items.length - 1) ? 'none' : '1px solid var(--line)',
                        display: 'grid',
                        gridTemplateColumns: '64px 1fr auto auto',
                        alignItems: 'center',
                        gap: '14px'
                      }}
                    >
                      {/* Product Image Thumbnail */}
                      <div style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--surface)',
                        border: '1px solid var(--line)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        padding: '4px',
                        flexShrink: 0
                      }}>
                        <RenderImage src={item.image} alt={item.name} style={{ transform: 'scale(0.65)' }} />
                      </div>

                      {/* Product Name & Variant info */}
                      <div>
                        <Link
                          to={`/product/${item.id}`}
                          target="_blank"
                          style={{ fontWeight: 700, fontSize: '14px', color: 'var(--ink)', textDecoration: 'none' }}
                        >
                          {item.name} ↗
                        </Link>
                        <div style={{ fontSize: '11px', color: 'var(--mute)', marginTop: '2px' }}>
                          SKU: {item.sku}
                        </div>
                        <div style={{ display: 'flex', gap: '6px', marginTop: '4px', alignItems: 'center', flexWrap: 'wrap' }}>
                          <span style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            background: 'var(--highlight-light)',
                            color: 'var(--highlight)',
                            padding: '1px 6px',
                            borderRadius: '3px'
                          }}>
                            Size: {item.size}
                          </span>
                          <span style={{
                            fontSize: '10px',
                            fontWeight: 600,
                            background: 'var(--surface)',
                            border: '1px solid var(--line)',
                            color: 'var(--ink)',
                            padding: '1px 6px',
                            borderRadius: '3px'
                          }}>
                            Color: {item.color}
                          </span>
                        </div>
                      </div>

                      {/* Unit Price & Qty */}
                      <div style={{ textAlign: 'right', fontSize: '12px', color: 'var(--mute)' }}>
                        <div>GH₵{Number(item.price || 0).toFixed(2)}</div>
                        <div style={{ fontWeight: 600, color: 'var(--ink)', marginTop: '2px' }}>
                          Qty: {item.quantity}
                        </div>
                      </div>

                      {/* Subtotal */}
                      <div className="item-subtotal-cell" style={{ textAlign: 'right', minWidth: '80px' }}>
                        <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--highlight)' }}>
                          GH₵{(item.itemTotal || (Number(item.price || 0) * item.quantity)).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div
              className="admin-modal-footer"
              style={{
                padding: '14px 20px',
                borderTop: '1px solid var(--line)',
                background: 'var(--surface)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div style={{ fontSize: '11px', color: 'var(--mute)' }}>
                Status: <b style={{ color: 'var(--ink)' }}>{selectedOrder.status}</b>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => window.print()}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--line)',
                    background: '#ffffff',
                    color: 'var(--ink)',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  🖨️ Print
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="btn"
                  style={{ padding: '8px 18px', fontSize: '12px' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
