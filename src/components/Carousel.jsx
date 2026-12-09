import { useEffect, useRef, useState } from 'react'
import { IconChevron, IconImage } from './Icons'

/** Carrossel com scroll-snap nativo: swipe no celular, setas e miniaturas no desktop. */
export default function Carousel({ images = [], alt = '' }) {
  const track = useRef(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => setActive(Math.round(el.scrollLeft / el.clientWidth))
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  const go = (i) => {
    const el = track.current
    const idx = (i + images.length) % images.length
    el?.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' })
  }

  const onKey = (e) => {
    if (e.key === 'ArrowRight') go(active + 1)
    if (e.key === 'ArrowLeft') go(active - 1)
  }

  if (!images.length) {
    return <div className="carousel"><div className="carousel-empty"><IconImage width="48" height="48" /><span>Sem fotos</span></div></div>
  }

  return (
    <div className="carousel-wrap">
      <div className="carousel" tabIndex={0} onKeyDown={onKey} aria-roledescription="carrossel" aria-label={`Fotos de ${alt}`}>
        <div className="carousel-track" ref={track}>
          {images.map((img, i) => (
            <div className="carousel-slide" key={i} aria-label={`${i + 1} de ${images.length}`}>
              <img src={img.url} alt={`${alt} — foto ${i + 1}`} loading={i === 0 ? 'eager' : 'lazy'} draggable="false" />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <button className="carousel-btn prev" onClick={() => go(active - 1)} aria-label="Foto anterior"><IconChevron dir="left" /></button>
            <button className="carousel-btn next" onClick={() => go(active + 1)} aria-label="Próxima foto"><IconChevron /></button>
            <div className="carousel-dots">
              {images.map((_, i) => <span key={i} className={i === active ? 'on' : ''} />)}
            </div>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="thumbs">
          {images.map((img, i) => (
            <button key={i} className={`thumb ${i === active ? 'on' : ''}`} onClick={() => go(i)} aria-label={`Ver foto ${i + 1}`}>
              <img src={img.url} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
