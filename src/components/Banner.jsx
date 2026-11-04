export default function Banner({ title, subtitle, backgroundImage }) {
  return (
    <div
      className="page-banner"
      style={{
        background: backgroundImage || 'var(--hero)'
      }}
    >
      <div style={{ position: 'relative', zIndex: 2, maxWidth: '800px' }}>
        <h1 style={{
          fontSize: '44px',
          fontWeight: 700,
          margin: '0 0 14px',
          color: 'var(--ink)',
          lineHeight: 1.2
        }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{
            fontSize: '16px',
            color: 'var(--mute)',
            margin: 0,
            lineHeight: 1.6
          }}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}
