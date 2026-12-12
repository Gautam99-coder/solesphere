import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import heroFallbackImage from "../assets/Moody Chunky Sneaker Product Shot.png";

export default function HeroCarousel({ slides = [] }) {
  const activeSlides = slides.filter((s) => s.isActive !== false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = activeSlides.length ? index % activeSlides.length : 0;

  useEffect(() => {
    if (paused || activeSlides.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % activeSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, activeSlides.length]);

  if (!activeSlides.length) return null;

  const current = activeSlides[safeIndex];
  const prevSlide = () =>
    setIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  const nextSlide = () =>
    setIndex((prev) => (prev + 1) % activeSlides.length);

  return (
    <section
      className="hero editorial-hero hero-carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured collections"
    >
      <div className="hero-dark-panel" />

      <div className="hero-copy" key={current._id || safeIndex}>
        <span className="eyebrow hero-kicker">{current.kicker}</span>
        <h1>
          <span>{current.title}</span>
          <span>{current.highlight}</span>
        </h1>
        <p>{current.subtitle}</p>
        <div className="hero-actions">
          <Link to={current.ctaUrl || "/shop"} className="button button-orange">
            {current.ctaLabel || "Shop collection"} <span>↗</span>
          </Link>
          {current.secondaryLabel && (
            <Link to={current.secondaryUrl || "/collections"} className="hero-link">
              {current.secondaryLabel} <span>↗</span>
            </Link>
          )}
        </div>
      </div>

      <div className="hero-photo-wrap">
        <img
          key={current.imageUrl || safeIndex}
          className="hero-campaign-image hero-carousel-img"
          src={current.imageUrl || heroFallbackImage}
          alt={current.title}
          fetchPriority="high"
        />
        {current.badge && <span className="hero-photo-index">{current.badge}</span>}
      </div>

      {activeSlides.length > 1 && (
        <>
          <button
            type="button"
            className="carousel-arrow carousel-prev"
            aria-label="Previous slide"
            onClick={prevSlide}
          >
            ←
          </button>
          <button
            type="button"
            className="carousel-arrow carousel-next"
            aria-label="Next slide"
            onClick={nextSlide}
          >
            →
          </button>

          <div className="carousel-dots" role="tablist" aria-label="Slide controls">
            {activeSlides.map((slide, i) => (
              <button
                key={slide._id || i}
                type="button"
                role="tab"
                aria-selected={i === safeIndex}
                aria-label={`Go to slide ${i + 1}`}
                className={`carousel-dot ${i === safeIndex ? "active" : ""}`}
                onClick={() => setIndex(i)}
              />
            ))}
            <span className="carousel-counter">
              {String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(activeSlides.length).padStart(2, "0")}
            </span>
          </div>
        </>
      )}

      <div className="hero-bottom-strip">
        <span>MOVE YOUR WAY</span>
        <b>SNEAKERS</b>
        <b>RUNNING</b>
        <b>FORMAL</b>
        <b>CASUAL</b>
        <span>BUILT TO MOVE — 01</span>
      </div>
    </section>
  );
}
