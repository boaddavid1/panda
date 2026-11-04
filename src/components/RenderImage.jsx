export default function RenderImage({ src, alt = '', style = {} }) {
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
        fontSize: '20px',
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

