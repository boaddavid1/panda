import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import slide1 from '../assets/slides/slide-1.jpg'
import slide2 from '../assets/slides/slide-2.jpg'
import slide3 from '../assets/slides/slide-3.jpg'

const SLIDES = [
  {
    id: 1,
    image: slide1,
    alt: 'Panda Collections - Curated Streetwear for the Bold - Sneakers, Apparel, Watches & Accessories',
    link: '/shop',
    tag: 'NEW DROP'
  },
  {
    id: 2,
    image: slide2,
    alt: 'Panda Collections - Elevate Your Everyday - The Ultimate Streetwear & Sneaker Curation',
    link: '/shop',
    tag: 'COLLECTION'
  },
  {
    id: 3,
    image: slide3,
    alt: 'Panda Collections - The New Urban Essentials - Wholesale & Retail',
    link: '/shop',
    tag: 'ESSENTIALS'
  }
]

export default function HeroSlider() {
  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)

  // Auto-play timer
  useEffect(() => {
    if (isPaused) return
    const interval = setInterval(() => {
      setCurrent(prev => (prev + 1) % SLIDES.length)
    }, 4500)
    return () => clearInterval(interval)
  }, [isPaused])

  const goToSlide = (index) => {
    setCurrent(index)
  }

  const prevSlide = () => {
    setCurrent(prev => (prev - 1 + SLIDES.length) % SLIDES.length)
  }

  const nextSlide = () => {
    setCurrent(prev => (prev + 1) % SLIDES.length)
  }

  // Touch Swipe Handlers for mobile
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX
  }

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        nextSlide() // swiped left
      } else {
        prevSlide() // swiped right
      }
    }
    touchStartX.current = 0
    touchEndX.current = 0
  }

  return (
    <section
      className="hero-slider-wrap"
      aria-label="Featured Streetwear Collections"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="hero-slider">
        {SLIDES.map((slide, index) => {
          const isActive = index === current
          return (
            <Link
              key={slide.id}
              to={slide.link}
              className={`hero-slide ${isActive ? 'active' : ''}`}
              aria-hidden={!isActive}
              tabIndex={isActive ? 0 : -1}
              aria-label={slide.alt}
            >
              <img
                src={slide.image}
                alt={slide.alt}
                loading={index === 0 ? 'eager' : 'lazy'}
                draggable="false"
              />
            </Link>
          )
        })}

        {/* Previous Arrow Button */}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); prevSlide() }}
          className="hero-slider-arrow prev"
          aria-label="Previous slide"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Next Arrow Button */}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); nextSlide() }}
          className="hero-slider-arrow next"
          aria-label="Next slide"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* Pagination Dots */}
        <div className="hero-slider-dots" role="tablist" aria-label="Slide indicators">
          {SLIDES.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={index === current}
              aria-label={`Go to slide ${index + 1}`}
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); goToSlide(index) }}
              className={`hero-slider-dot ${index === current ? 'active' : ''}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

