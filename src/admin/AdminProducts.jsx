import { useState, useEffect } from 'react'
import {
  getStoredProducts,
  saveStoredProducts,
  categories,
  createProductInDB,
  updateProductInDB,
  deleteProductFromDB,
  fetchProductsFromDB
} from '../data/products'

// Standard apparel size presets
const PRESET_SIZES = [
  'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', 'One Size',
  '28', '30', '32', '34', '36', '38'
]

// Standard apparel color presets with palette dots
const PRESET_COLORS = [
  { name: 'Black', hex: '#111111' },
  { name: 'White', hex: '#f8fafc', border: true },
  { name: 'Heather Grey', hex: '#9ca3af' },
  { name: 'Charcoal', hex: '#374151' },
  { name: 'Terracotta', hex: '#c85a32' },
  { name: 'Olive Sage', hex: '#5c7c64' },
  { name: 'Navy Blue', hex: '#1e3a5f' },
  { name: 'Sand / Beige', hex: '#d4b996' },
  { name: 'Chocolate Brown', hex: '#4a2e18' },
  { name: 'Vintage Rust', hex: '#a8421c' },
  { name: 'Forest Green', hex: '#1e4620' },
  { name: 'Mustard Amber', hex: '#d97706' }
]

// Helper component to render an image whether it is SVG code or an image URL / data URL
export function RenderImage({ src, alt = '', style = {} }) {
  if (!src) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f8fafc',
        color: '#94a3b8',
        fontSize: '24px',
        border: '1px dashed #cbd5e1',
        borderRadius: 'var(--radius-sm)',
        ...style
      }}>
        🖼️
      </div>
    )
  }
  if (typeof src === 'string' && src.trim().startsWith('<svg')) {
    return (
      <div
        dangerouslySetInnerHTML={{ __html: src }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          ...style
        }}
      />
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        ...style
      }}
    />
  )
}

export default function AdminProducts() {
  const [productList, setProductList] = useState(getStoredProducts())
  const [isEditing, setIsEditing] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    category: 'tees',
    price: 'GH₵',
    oldPrice: '',
    discount: 0,
    tag: '',
    description: '',
    images: ['', '', ''],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Black', 'White']
  })

  // Local inputs for custom sizes and colors
  const [newSizeInput, setNewSizeInput] = useState('')
  const [newColorInput, setNewColorInput] = useState('')
  const [newColorPicker, setNewColorPicker] = useState('#111111')

  // Synchronize products with MySQL database
  useEffect(() => {
    fetchProductsFromDB().then(data => {
      if (Array.isArray(data)) setProductList(data)
    })
    const handleUpdate = () => setProductList(getStoredProducts())
    window.addEventListener('products_updated', handleUpdate)
    window.addEventListener('storage', handleUpdate)
    return () => {
      window.removeEventListener('products_updated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [])

  const handleAddNew = () => {
    setIsEditing('new')
    setFormData({
      name: '',
      category: 'tees',
      price: 'GH₵',
      oldPrice: '',
      discount: 0,
      tag: 'NEW',
      description: '',
      images: ['', '', ''],
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Black', 'White']
    })
    setNewSizeInput('')
    setNewColorInput('')
  }

  const handleEdit = (product) => {
    setIsEditing(product.id)
    const existingImages = product.images && product.images.length > 0
      ? [...product.images]
      : [product.svg || '', '', '']
    while (existingImages.length < 3) {
      existingImages.push('')
    }
    setFormData({
      ...product,
      images: existingImages,
      sizes: (product.sizes && product.sizes.length > 0) ? [...product.sizes] : ['S', 'M', 'L', 'XL'],
      colors: (product.colors && product.colors.length > 0) ? [...product.colors] : ['Black', 'White']
    })
    setNewSizeInput('')
    setNewColorInput('')
  }

  const handleImageSlotChange = (index, value) => {
    const newImages = [...formData.images]
    newImages[index] = value
    setFormData({ ...formData, images: newImages })
  }

  const handleFileUpload = (index, file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = (e) => {
      handleImageSlotChange(index, e.target.result)
    }
    reader.readAsDataURL(file)
  }

  const handleClearSlot = (index) => {
    handleImageSlotChange(index, '')
  }

  // --- SIZES MANAGEMENT HANDLERS ---
  const handleToggleSize = (size) => {
    const current = formData.sizes || []
    if (current.includes(size)) {
      setFormData({ ...formData, sizes: current.filter(s => s !== size) })
    } else {
      setFormData({ ...formData, sizes: [...current, size] })
    }
  }

  const handleAddCustomSize = () => {
    const val = newSizeInput.trim()
    if (!val) return
    const current = formData.sizes || []
    if (current.some(s => s.toLowerCase() === val.toLowerCase())) {
      alert(`Size "${val}" is already added.`)
      return
    }
    setFormData({ ...formData, sizes: [...current, val] })
    setNewSizeInput('')
  }

  const handleRemoveSize = (sizeToRemove) => {
    const current = formData.sizes || []
    setFormData({ ...formData, sizes: current.filter(s => s !== sizeToRemove) })
  }

  const handleSelectAllStandardSizes = () => {
    const standards = ['S', 'M', 'L', 'XL', '2XL']
    const current = formData.sizes || []
    const combined = Array.from(new Set([...current, ...standards]))
    setFormData({ ...formData, sizes: combined })
  }

  const handleClearSizes = () => {
    setFormData({ ...formData, sizes: [] })
  }

  // --- COLORS MANAGEMENT HANDLERS ---
  const handleToggleColor = (colorName) => {
    const current = formData.colors || []
    if (current.includes(colorName)) {
      setFormData({ ...formData, colors: current.filter(c => c !== colorName) })
    } else {
      setFormData({ ...formData, colors: [...current, colorName] })
    }
  }

  const handleAddCustomColor = () => {
    const val = newColorInput.trim()
    if (!val) return
    const current = formData.colors || []
    if (current.some(c => c.toLowerCase() === val.toLowerCase())) {
      alert(`Color "${val}" is already added.`)
      return
    }
    setFormData({ ...formData, colors: [...current, val] })
    setNewColorInput('')
  }

  const handleRemoveColor = (colorToRemove) => {
    const current = formData.colors || []
    setFormData({ ...formData, colors: current.filter(c => c !== colorToRemove) })
  }

  const handleClearColors = () => {
    setFormData({ ...formData, colors: [] })
  }

  const handleSave = () => {
    if (!formData.name.trim()) {
      alert('Please enter a product name.')
      return
    }
    if (!formData.price.trim() || formData.price.trim() === 'GH₵') {
      alert('Please enter a valid price in Ghana Cedis (e.g. GH₵75.00).')
      return
    }

    // Filter valid images (at least 2 images required, 3rd optional)
    const validImages = (formData.images || []).filter(img => img && img.trim() !== '')
    if (validImages.length < 2) {
      alert('Please provide at least 2 images (Image 1 and Image 2) for this product (2 to 3 images allowed).')
      return
    }

    // Size and Color validations
    if (!formData.sizes || formData.sizes.length === 0) {
      alert('Please select or add at least one available size (e.g. S, M, L).')
      return
    }
    if (!formData.colors || formData.colors.length === 0) {
      alert('Please select or add at least one available color (e.g. Black, White).')
      return
    }

    let cleanPrice = formData.price.trim()
    if (!cleanPrice.startsWith('GH₵')) {
      cleanPrice = `GH₵${cleanPrice}`
    }
    let cleanOldPrice = formData.oldPrice ? formData.oldPrice.trim() : ''
    if (cleanOldPrice && !cleanOldPrice.startsWith('GH₵')) {
      cleanOldPrice = `GH₵${cleanOldPrice}`
    }

    if (isEditing === 'new') {
      const newProduct = {
        name: formData.name.trim(),
        category: formData.category,
        price: cleanPrice,
        oldPrice: cleanOldPrice,
        discount: Number(formData.discount) || 0,
        tag: formData.tag || '',
        description: formData.description || '',
        sizes: [...formData.sizes],
        colors: [...formData.colors],
        images: validImages
      }
      createProductInDB(newProduct).then(() => {
        setProductList(getStoredProducts())
      })
    } else {
      const updateData = {
        name: formData.name.trim(),
        category: formData.category,
        price: cleanPrice,
        oldPrice: cleanOldPrice,
        discount: Number(formData.discount) || 0,
        tag: formData.tag || '',
        description: formData.description || '',
        sizes: [...formData.sizes],
        colors: [...formData.colors],
        images: validImages
      }
      updateProductInDB(isEditing, updateData).then(() => {
        setProductList(getStoredProducts())
      })
    }

    setIsEditing(null)
  }

  const handleCancel = () => {
    setIsEditing(null)
  }

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this product from MySQL database?')) {
      deleteProductFromDB(id).then(() => {
        setProductList(getStoredProducts())
      })
    }
  }

  return (
    <div>
      <div className="admin-header-flex" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, margin: 0, color: 'var(--ink)' }}>Product Catalog</h1>
          <p style={{ color: 'var(--mute)', margin: '4px 0 0', fontSize: '13px' }}>
            Manage apparel products, multi-image galleries (2 to 3 views), sizes, and colors.
          </p>
        </div>
        <button className="btn" onClick={handleAddNew} style={{ padding: '10px 20px', fontSize: '13px' }}>
          + Add New Product
        </button>
      </div>

      {/* Add / Edit Form Modal or Panel */}
      {isEditing !== null && (
        <div className="admin-product-form" style={{
          background: '#ffffff',
          padding: '28px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--line)',
          marginBottom: '32px',
          boxShadow: 'var(--shadow-md)',
          boxSizing: 'border-box'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '14px', borderBottom: '1px solid var(--line)' }}>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 700, margin: 0, color: 'var(--ink)' }}>
                {isEditing === 'new' ? 'Add New Apparel Product' : `Edit Product: ${formData.name}`}
              </h2>
              <p style={{ fontSize: '12px', color: 'var(--mute)', margin: '4px 0 0' }}>
                Every product must have <b>2 to 3 images</b> (front, back, and optional detail view).
              </p>
            </div>
            <button
              onClick={handleCancel}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '20px',
                cursor: 'pointer',
                color: 'var(--mute)'
              }}
            >
              ✕
            </button>
          </div>

          {/* Form Fields Grid */}
          <div className="admin-product-form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px' }}>Product Name *</label>
              <input
                type="text"
                required
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Heavyweight Boxy Tee"
                className="checkout-input"
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px' }}>Category *</label>
              <select
                value={formData.category || 'tees'}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="checkout-input"
                style={{ background: '#ffffff', cursor: 'pointer' }}
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px' }}>Price (GH₵) *</label>
              <input
                type="text"
                required
                value={formData.price || ''}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="e.g. GH₵45.00"
                className="checkout-input"
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px' }}>Old Price (GH₵)</label>
              <input
                type="text"
                value={formData.oldPrice || ''}
                onChange={(e) => setFormData({ ...formData, oldPrice: e.target.value })}
                placeholder="e.g. GH₵60.00"
                className="checkout-input"
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px' }}>Discount (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.discount || 0}
                onChange={(e) => setFormData({ ...formData, discount: parseInt(e.target.value) || 0 })}
                className="checkout-input"
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px' }}>Badge / Tag</label>
              <input
                type="text"
                value={formData.tag || ''}
                onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                placeholder="HOT, NEW, LIMITED..."
                className="checkout-input"
              />
            </div>
          </div>

          {/* Description */}
          <div style={{ marginBottom: '28px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px' }}>Garment Description &amp; Fabric Specs</label>
            <textarea
              rows="3"
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Fabric weight, GSM, fit, cut, and care instructions..."
              className="checkout-input"
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* ========================================================
              GARMENT VARIANTS: SIZES & COLORS MANAGEMENT
              ======================================================== */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--line)',
            borderRadius: 'var(--radius-md)',
            padding: '24px',
            marginBottom: '32px',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: 'var(--ink)' }}>
                  Garment Variants: Sizes &amp; Colors *
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--mute)' }}>
                  Add, toggle, and manage available sizes and colors for this product. Customers on the main site can pick from these options.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--highlight)', background: 'var(--highlight-light)', padding: '5px 12px', borderRadius: '4px' }}>
                  {(formData.sizes || []).length} Size{(formData.sizes || []).length !== 1 ? 's' : ''}
                </span>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--highlight)', background: 'var(--highlight-light)', padding: '5px 12px', borderRadius: '4px' }}>
                  {(formData.colors || []).length} Color{(formData.colors || []).length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Side-by-side 2-column layout for Sizes and Colors */}
            <div className="admin-variants-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>

              {/* --- SIZES MANAGER --- */}
              <div style={{
                background: 'var(--surface)',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius-sm)',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px' }}>📏</span>
                    <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: 'var(--ink)' }}>
                      Available Sizes *
                    </h4>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', fontSize: '11px' }}>
                    <button
                      type="button"
                      onClick={handleSelectAllStandardSizes}
                      style={{ background: 'none', border: 'none', color: 'var(--highlight)', cursor: 'pointer', textDecoration: 'underline', padding: 0, fontWeight: 600 }}
                    >
                      + Standard (S–2XL)
                    </button>
                    <span style={{ color: 'var(--mute)' }}>|</span>
                    <button
                      type="button"
                      onClick={handleClearSizes}
                      style={{ background: 'none', border: 'none', color: 'var(--mute)', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* Preset Sizes Bar */}
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--mute)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Quick Toggle Presets:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {PRESET_SIZES.map(size => {
                      const isSelected = (formData.sizes || []).includes(size)
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => handleToggleSize(size)}
                          title={isSelected ? `Click to remove size ${size}` : `Click to add size ${size}`}
                          style={{
                            padding: '6px 11px',
                            borderRadius: '4px',
                            border: isSelected ? '1.5px solid var(--ink)' : '1px solid var(--line)',
                            background: isSelected ? 'var(--ink)' : '#ffffff',
                            color: isSelected ? '#ffffff' : 'var(--ink)',
                            fontSize: '12px',
                            fontWeight: isSelected ? 700 : 500,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          {isSelected ? `✓ ${size}` : size}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Custom Size Input */}
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--mute)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Add Custom Size:
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      value={newSizeInput}
                      onChange={(e) => setNewSizeInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddCustomSize()
                        }
                      }}
                      placeholder="e.g. 40, Oversized, 4XL, Kids M..."
                      className="checkout-input"
                      style={{ fontSize: '12px', padding: '8px 12px', height: '36px' }}
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomSize}
                      style={{
                        whiteSpace: 'nowrap',
                        padding: '0 16px',
                        height: '36px',
                        background: 'var(--ink)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      + Add Size
                    </button>
                  </div>
                </div>

                {/* Active Selected Sizes List */}
                <div style={{ borderTop: '1px solid var(--line)', paddingTop: '12px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--mute)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Configured Sizes ({(formData.sizes || []).length}):
                  </div>
                  {(!formData.sizes || formData.sizes.length === 0) ? (
                    <div style={{ fontSize: '12px', color: '#dc2626', background: '#fef2f2', padding: '8px 12px', borderRadius: '4px', border: '1px solid #fee2e2' }}>
                      ⚠️ At least one size is required. Click a preset above or add a custom size.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {formData.sizes.map(size => (
                        <span
                          key={size}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 10px',
                            background: '#ffffff',
                            border: '1px solid var(--line)',
                            borderRadius: '16px',
                            fontSize: '12px',
                            fontWeight: 700,
                            color: 'var(--ink)',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
                          }}
                        >
                          {size}
                          <button
                            type="button"
                            onClick={() => handleRemoveSize(size)}
                            title={`Remove size ${size}`}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--mute)',
                              cursor: 'pointer',
                              fontSize: '15px',
                              lineHeight: 1,
                              padding: 0,
                              display: 'flex',
                              alignItems: 'center'
                            }}
                            onMouseEnter={(e) => e.target.style.color = '#dc2626'}
                            onMouseLeave={(e) => e.target.style.color = 'var(--mute)'}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* --- COLORS MANAGER --- */}
              <div style={{
                background: 'var(--surface)',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius-sm)',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px' }}>🎨</span>
                    <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: 'var(--ink)' }}>
                      Available Colors *
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearColors}
                    style={{ background: 'none', border: 'none', color: 'var(--mute)', cursor: 'pointer', textDecoration: 'underline', fontSize: '11px', padding: 0 }}
                  >
                    Clear All
                  </button>
                </div>

                {/* Preset Colorways Palette */}
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--mute)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Quick Toggle Colorways:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {PRESET_COLORS.map(c => {
                      const isSelected = (formData.colors || []).includes(c.name)
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => handleToggleColor(c.name)}
                          title={isSelected ? `Click to remove color ${c.name}` : `Click to add color ${c.name}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 10px',
                            borderRadius: '4px',
                            border: isSelected ? '1.5px solid var(--ink)' : '1px solid var(--line)',
                            background: '#ffffff',
                            boxShadow: isSelected ? '0 0 0 2px rgba(17,17,17,0.7)' : 'none',
                            color: 'var(--ink)',
                            fontSize: '12px',
                            fontWeight: isSelected ? 700 : 500,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <span style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            background: c.hex,
                            border: c.border ? '1px solid #cbd5e1' : '1px solid rgba(0,0,0,0.15)',
                            display: 'inline-block'
                          }} />
                          {isSelected ? `✓ ${c.name}` : c.name}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Custom Color Input */}
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--mute)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Add Custom Colorway:
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="color"
                      value={newColorPicker}
                      onChange={(e) => setNewColorPicker(e.target.value)}
                      title="Pick swatch preview tone"
                      style={{
                        width: '36px',
                        height: '36px',
                        padding: '2px',
                        border: '1px solid var(--line)',
                        borderRadius: 'var(--radius-sm)',
                        cursor: 'pointer',
                        background: '#ffffff'
                      }}
                    />
                    <input
                      type="text"
                      value={newColorInput}
                      onChange={(e) => setNewColorInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddCustomColor()
                        }
                      }}
                      placeholder="e.g. Cobalt Blue, Lavender, Acid Wash..."
                      className="checkout-input"
                      style={{ fontSize: '12px', padding: '8px 12px', height: '36px', flex: 1 }}
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomColor}
                      style={{
                        whiteSpace: 'nowrap',
                        padding: '0 16px',
                        height: '36px',
                        background: 'var(--ink)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      + Add Color
                    </button>
                  </div>
                </div>

                {/* Active Selected Colors List */}
                <div style={{ borderTop: '1px solid var(--line)', paddingTop: '12px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--mute)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Configured Colors ({(formData.colors || []).length}):
                  </div>
                  {(!formData.colors || formData.colors.length === 0) ? (
                    <div style={{ fontSize: '12px', color: '#dc2626', background: '#fef2f2', padding: '8px 12px', borderRadius: '4px', border: '1px solid #fee2e2' }}>
                      ⚠️ At least one colorway is required. Click a preset above or add a custom color.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {formData.colors.map(col => {
                        const preset = PRESET_COLORS.find(c => c.name.toLowerCase() === col.toLowerCase())
                        const dotColor = preset ? preset.hex : 'var(--highlight)'
                        return (
                          <span
                            key={col}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '4px 10px',
                              background: '#ffffff',
                              border: '1px solid var(--line)',
                              borderRadius: '16px',
                              fontSize: '12px',
                              fontWeight: 600,
                              color: 'var(--ink)',
                              boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
                            }}
                          >
                            <span style={{
                              width: '10px',
                              height: '10px',
                              borderRadius: '50%',
                              background: dotColor,
                              border: '1px solid rgba(0,0,0,0.15)'
                            }} />
                            {col}
                            <button
                              type="button"
                              onClick={() => handleRemoveColor(col)}
                              title={`Remove color ${col}`}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: 'var(--mute)',
                                cursor: 'pointer',
                                fontSize: '15px',
                                lineHeight: 1,
                                padding: 0,
                                display: 'flex',
                                alignItems: 'center'
                              }}
                              onMouseEnter={(e) => e.target.style.color = '#dc2626'}
                              onMouseLeave={(e) => e.target.style.color = 'var(--mute)'}
                            >
                              ×
                            </button>
                          </span>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* ========================================================
              PRODUCT IMAGES (2 TO 3 IMAGES)
              ======================================================== */}
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--radius-md)',
            padding: '24px',
            marginBottom: '32px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: 'var(--ink)' }}>
                  Product Images (2 to 3 Images) *
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--mute)' }}>
                  Image 1 (Front) and Image 2 (Back) are required. Image 3 (Detail/Styling) is optional.
                  Upload files directly or enter image URLs.
                </p>
              </div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--highlight)', background: 'var(--highlight-light)', padding: '4px 10px', borderRadius: '4px' }}>
                {(formData.images || []).filter(img => img && img.trim() !== '').length} of 3 Images Configured
              </div>
            </div>

            {/* 3 Image Slots Grid */}
            <div className="admin-images-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              {/* Slot 1: Primary Image */}
              <div style={{
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius-sm)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)' }}>
                    Image 1: Front / Primary
                  </span>
                  <span style={{ fontSize: '10px', fontWeight: 700, background: '#ef4444', color: '#fff', padding: '2px 6px', borderRadius: '3px' }}>
                    Required
                  </span>
                </div>

                {/* Preview Thumbnail */}
                <div style={{
                  height: '140px',
                  background: 'var(--surface)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--line)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  padding: '10px'
                }}>
                  <RenderImage src={formData.images[0]} alt="Primary image" style={{ transform: 'scale(1.2)' }} />
                </div>

                {/* File Upload */}
                <div>
                  <label style={{
                    display: 'block',
                    padding: '8px 12px',
                    textAlign: 'center',
                    background: 'var(--surface)',
                    border: '1px dashed var(--line)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    color: 'var(--ink)',
                    transition: 'var(--transition)'
                  }}>
                    📁 Upload Image File
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => e.target.files?.[0] && handleFileUpload(0, e.target.files[0])}
                    />
                  </label>
                </div>

                {/* URL Input */}
                <div>
                  <input
                    type="text"
                    placeholder="Or paste image URL / SVG"
                    value={formData.images[0]?.startsWith('data:') ? '[Uploaded File]' : formData.images[0]}
                    onChange={(e) => handleImageSlotChange(0, e.target.value)}
                    style={{ fontSize: '11px' }}
                    className="checkout-input"
                  />
                </div>
              </div>

              {/* Slot 2: Secondary Image */}
              <div style={{
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius-sm)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)' }}>
                    Image 2: Back / Secondary
                  </span>
                  <span style={{ fontSize: '10px', fontWeight: 700, background: '#ef4444', color: '#fff', padding: '2px 6px', borderRadius: '3px' }}>
                    Required
                  </span>
                </div>

                {/* Preview Thumbnail */}
                <div style={{
                  height: '140px',
                  background: 'var(--surface)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--line)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  padding: '10px'
                }}>
                  <RenderImage src={formData.images[1]} alt="Secondary image" style={{ transform: 'scale(1.2)' }} />
                </div>

                {/* File Upload */}
                <div>
                  <label style={{
                    display: 'block',
                    padding: '8px 12px',
                    textAlign: 'center',
                    background: 'var(--surface)',
                    border: '1px dashed var(--line)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    color: 'var(--ink)',
                    transition: 'var(--transition)'
                  }}>
                    📁 Upload Image File
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => e.target.files?.[0] && handleFileUpload(1, e.target.files[0])}
                    />
                  </label>
                </div>

                {/* URL Input */}
                <div>
                  <input
                    type="text"
                    placeholder="Or paste image URL / SVG"
                    value={formData.images[1]?.startsWith('data:') ? '[Uploaded File]' : formData.images[1]}
                    onChange={(e) => handleImageSlotChange(1, e.target.value)}
                    style={{ fontSize: '11px' }}
                    className="checkout-input"
                  />
                </div>
              </div>

              {/* Slot 3: Optional Detail Image */}
              <div style={{
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius-sm)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)' }}>
                    Image 3: Detail / Angle
                  </span>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span style={{ fontSize: '10px', fontWeight: 700, background: 'var(--mute)', color: '#fff', padding: '2px 6px', borderRadius: '3px' }}>
                      Optional
                    </span>
                    {formData.images[2] && (
                      <button
                        type="button"
                        onClick={() => handleClearSlot(2)}
                        style={{ border: 'none', background: 'none', color: '#ef4444', fontSize: '11px', cursor: 'pointer', padding: 0 }}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {/* Preview Thumbnail */}
                <div style={{
                  height: '140px',
                  background: 'var(--surface)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--line)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  padding: '10px'
                }}>
                  <RenderImage src={formData.images[2]} alt="Detail image" style={{ transform: 'scale(1.2)' }} />
                </div>

                {/* File Upload */}
                <div>
                  <label style={{
                    display: 'block',
                    padding: '8px 12px',
                    textAlign: 'center',
                    background: 'var(--surface)',
                    border: '1px dashed var(--line)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    color: 'var(--ink)',
                    transition: 'var(--transition)'
                  }}>
                    📁 Upload Image File
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => e.target.files?.[0] && handleFileUpload(2, e.target.files[0])}
                    />
                  </label>
                </div>

                {/* URL Input */}
                <div>
                  <input
                    type="text"
                    placeholder="Or paste image URL / SVG"
                    value={formData.images[2]?.startsWith('data:') ? '[Uploaded File]' : formData.images[2]}
                    onChange={(e) => handleImageSlotChange(2, e.target.value)}
                    style={{ fontSize: '11px' }}
                    className="checkout-input"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="admin-form-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleCancel}
              style={{
                padding: '12px 28px',
                border: '1px solid var(--line)',
                background: '#ffffff',
                color: 'var(--ink)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 600
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn"
              onClick={handleSave}
              style={{ padding: '12px 32px' }}
            >
              Save Product &amp; Variants
            </button>
          </div>
        </div>
      )}

      {/* Products Catalog Table & Mobile Cards */}
      <div style={{
        background: '#ffffff',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--line)',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden'
      }}>
        {/* Desktop Table (hidden on mobile via CSS) */}
        <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <table className="admin-desktop-table">
            <thead>
              <tr style={{ background: 'var(--surface)', borderBottom: '1px solid var(--line)' }}>
                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: 600, fontSize: '12px', color: 'var(--mute)', textTransform: 'uppercase' }}>Image</th>
                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: 600, fontSize: '12px', color: 'var(--mute)', textTransform: 'uppercase' }}>Product Name</th>
                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: 600, fontSize: '12px', color: 'var(--mute)', textTransform: 'uppercase' }}>Category</th>
                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: 600, fontSize: '12px', color: 'var(--mute)', textTransform: 'uppercase' }}>Price</th>
                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: 600, fontSize: '12px', color: 'var(--mute)', textTransform: 'uppercase' }}>Sizes &amp; Colors</th>
                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: 600, fontSize: '12px', color: 'var(--mute)', textTransform: 'uppercase' }}>Tag</th>
                <th style={{ padding: '14px 20px', textAlign: 'right', fontWeight: 600, fontSize: '12px', color: 'var(--mute)', textTransform: 'uppercase' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {productList.map((product) => {
                const imageCount = (product.images && product.images.length) || (product.svg ? 1 : 0)
                const primaryImg = (product.images && product.images[0]) || product.svg

                return (
                  <tr key={product.id} style={{ borderBottom: '1px solid var(--line)' }}>
                    {/* Thumbnail Preview */}
                    <td style={{ padding: '12px 20px', width: '64px' }}>
                      <div style={{
                        position: 'relative',
                        width: '48px',
                        height: '48px',
                        borderRadius: 'var(--radius-sm)',
                        background: '#ffffff',
                        border: '1px solid var(--line)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden'
                      }}>
                        <RenderImage src={primaryImg} alt={product.name} style={{ transform: 'scale(0.55)' }} />
                        {imageCount > 1 && (
                          <span
                            title={`${imageCount} images available`}
                            style={{
                              position: 'absolute',
                              bottom: '2px',
                              right: '2px',
                              background: 'rgba(17, 24, 39, 0.75)',
                              color: '#ffffff',
                              fontSize: '9px',
                              fontWeight: 700,
                              padding: '1px 3px',
                              borderRadius: '3px',
                              lineHeight: 1
                            }}
                          >
                            +{imageCount}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Name & SKU */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--ink)' }}>{product.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--mute)' }}>SKU: PC-{1000 + product.id}</div>
                    </td>

                    {/* Category */}
                    <td style={{ padding: '14px 20px', fontSize: '13px', textTransform: 'capitalize', color: 'var(--mute)' }}>
                      {categories.find(c => c.id === product.category)?.name || product.category || 'Apparel'}
                    </td>

                    {/* Price */}
                    <td style={{ padding: '14px 20px', fontSize: '14px', fontWeight: 600, color: 'var(--highlight)' }}>
                      {product.price}
                      {product.oldPrice && (
                        <span style={{ fontSize: '11px', color: '#9ca3af', textDecoration: 'line-through', marginLeft: '6px' }}>
                          {product.oldPrice}
                        </span>
                      )}
                    </td>

                    {/* Configured Sizes & Colors preview */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '150px' }}>
                        {/* Sizes badges */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px', alignItems: 'center' }}>
                          {(product.sizes && product.sizes.length > 0) ? (
                            <>
                              {product.sizes.slice(0, 4).map(s => (
                                <span
                                  key={s}
                                  style={{
                                    fontSize: '10px',
                                    fontWeight: 700,
                                    background: 'var(--surface)',
                                    border: '1px solid var(--line)',
                                    padding: '1px 5px',
                                    borderRadius: '3px',
                                    color: 'var(--ink)'
                                  }}
                                >
                                  {s}
                                </span>
                              ))}
                              {product.sizes.length > 4 && (
                                <span style={{ fontSize: '10px', color: 'var(--mute)', fontWeight: 600 }}>
                                  +{product.sizes.length - 4}
                                </span>
                              )}
                            </>
                          ) : (
                            <span style={{ fontSize: '11px', color: 'var(--mute)' }}>Default sizes</span>
                          )}
                        </div>

                        {/* Colors badges */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px', alignItems: 'center' }}>
                          {(product.colors && product.colors.length > 0) ? (
                            <>
                              {product.colors.slice(0, 3).map(c => {
                                const preset = PRESET_COLORS.find(p => p.name.toLowerCase() === c.toLowerCase())
                                const dot = preset ? preset.hex : 'var(--highlight)'
                                return (
                                  <span
                                    key={c}
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '3px',
                                      fontSize: '10px',
                                      fontWeight: 600,
                                      background: '#ffffff',
                                      border: '1px solid var(--line)',
                                      padding: '1px 6px',
                                      borderRadius: '10px',
                                      color: 'var(--ink)'
                                    }}
                                  >
                                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: dot, display: 'inline-block' }} />
                                    {c}
                                  </span>
                                )
                              })}
                              {product.colors.length > 3 && (
                                <span style={{ fontSize: '10px', color: 'var(--mute)', fontWeight: 600 }}>
                                  +{product.colors.length - 3}
                                </span>
                              )}
                            </>
                          ) : (
                            <span style={{ fontSize: '11px', color: 'var(--mute)' }}>Default colors</span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Tag */}
                    <td style={{ padding: '14px 20px' }}>
                      {product.tag ? (
                        <span style={{
                          padding: '3px 8px',
                          borderRadius: '4px',
                          fontSize: '10px',
                          fontWeight: 700,
                          background: 'var(--acc)',
                          color: '#ffffff'
                        }}>
                          {product.tag}
                        </span>
                      ) : (
                        <span style={{ color: '#cbd5e1' }}>—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                          title="Edit Product"
                          aria-label="Edit Product"
                          style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--line)',
                            background: '#ffffff',
                            color: 'var(--ink)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'var(--transition)'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'var(--surface)';
                            e.currentTarget.style.color = 'var(--highlight)';
                            e.currentTarget.style.borderColor = 'var(--highlight)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#ffffff';
                            e.currentTarget.style.color = 'var(--ink)';
                            e.currentTarget.style.borderColor = 'var(--line)';
                          }}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product.id)}
                          title="Delete Product"
                          aria-label="Delete Product"
                          style={{
                            width: '34px',
                            height: '34px',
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
                            e.currentTarget.style.background = '#fee2e2';
                            e.currentTarget.style.borderColor = '#fca5a5';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#fef2f2';
                            e.currentTarget.style.borderColor = '#fee2e2';
                          }}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            <line x1="10" y1="11" x2="10" y2="17" />
                            <line x1="14" y1="11" x2="14" y2="17" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {productList.length === 0 && (
                <tr>
                  <td colSpan="7" style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--mute)' }}>
                    <div style={{ fontSize: '36px', marginBottom: '12px' }}>📦</div>
                    <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--ink)', marginBottom: '4px' }}>
                      No products in catalog
                    </div>
                    <div style={{ fontSize: '13px', marginBottom: '16px' }}>
                      Add your first garment using the "+ Add New Product" button above.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Product Cards (shown on mobile <= 768px via CSS) */}
        <div className="admin-mobile-cards">
          {productList.length === 0 && (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--mute)' }}>
              <div style={{ fontSize: '32px', marginBottom: '10px' }}>📦</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--ink)', marginBottom: '4px' }}>
                No products in catalog
              </div>
              <div style={{ fontSize: '12px' }}>
                Tap "+ Add New Product" to create your first item.
              </div>
            </div>
          )}
          {productList.map((product) => {
            const imageCount = (product.images && product.images.length) || (product.svg ? 1 : 0)
            const primaryImg = (product.images && product.images[0]) || product.svg

            return (
              <div key={product.id} className="admin-card-item">
                {/* Product Top: Thumbnail + Info + Tag */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <div style={{
                    position: 'relative',
                    width: '64px',
                    height: '64px',
                    borderRadius: 'var(--radius-sm)',
                    background: '#ffffff',
                    border: '1px solid var(--line)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    flexShrink: 0
                  }}>
                    <RenderImage src={primaryImg} alt={product.name} style={{ transform: 'scale(0.6)' }} />
                    {imageCount > 1 && (
                      <span
                        title={`${imageCount} images available`}
                        style={{
                          position: 'absolute',
                          bottom: '3px',
                          right: '3px',
                          background: 'rgba(17, 24, 39, 0.75)',
                          color: '#ffffff',
                          fontSize: '9px',
                          fontWeight: 700,
                          padding: '1px 4px',
                          borderRadius: '3px',
                          lineHeight: 1
                        }}
                      >
                        +{imageCount}
                      </span>
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px' }}>
                      <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--ink)' }}>
                        {product.name}
                      </div>
                      {product.tag && (
                        <span style={{
                          fontSize: '9px',
                          fontWeight: 700,
                          background: 'var(--acc)',
                          color: '#fff',
                          padding: '2px 6px',
                          borderRadius: '3px'
                        }}>
                          {product.tag}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--mute)', marginTop: '2px' }}>
                      SKU: PC-{1000 + product.id} • {categories.find(c => c.id === product.category)?.name || product.category || 'Apparel'}
                    </div>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--highlight)', marginTop: '4px' }}>
                      {product.price}
                      {product.oldPrice && (
                        <span style={{ fontSize: '11px', color: '#9ca3af', textDecoration: 'line-through', marginLeft: '6px' }}>
                          {product.oldPrice}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Variants Preview (Sizes & Colors) */}
                <div style={{
                  background: 'var(--surface)',
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', alignItems: 'center' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--mute)' }}>Sizes:</span>
                    {(product.sizes || []).map(s => (
                      <span key={s} style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        background: '#ffffff',
                        border: '1px solid var(--line)',
                        padding: '1px 5px',
                        borderRadius: '3px',
                        color: 'var(--ink)'
                      }}>
                        {s}
                      </span>
                    ))}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', alignItems: 'center' }}>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--mute)' }}>Colors:</span>
                    {(product.colors || []).map(c => {
                      const preset = PRESET_COLORS.find(p => p.name.toLowerCase() === c.toLowerCase())
                      const dot = preset ? preset.hex : 'var(--highlight)'
                      return (
                        <span key={c} style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          fontSize: '10px',
                          fontWeight: 600,
                          background: '#ffffff',
                          border: '1px solid var(--line)',
                          padding: '1px 6px',
                          borderRadius: '10px',
                          color: 'var(--ink)'
                        }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: dot, display: 'inline-block' }} />
                          {c}
                        </span>
                      )
                    })}
                  </div>
                </div>

                {/* Bottom Row: SKU + Action Buttons */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '4px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--mute)' }}>
                    SKU: PC-{1000 + product.id}
                  </span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => handleEdit(product)}
                      title="Edit Product"
                      aria-label="Edit Product"
                      style={{
                        padding: '6px 14px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--line)',
                        background: '#ffffff',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: 'var(--ink)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(product.id)}
                      title="Delete Product"
                      aria-label="Delete Product"
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid #fee2e2',
                        background: '#fef2f2',
                        color: '#dc2626',
                        fontSize: '12px',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        <line x1="10" y1="11" x2="10" y2="17" />
                        <line x1="14" y1="11" x2="14" y2="17" />
                      </svg>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
