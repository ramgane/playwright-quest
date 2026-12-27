import { useEffect, useState } from 'react';

export default function Slider({ slides }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (n) => setI((n + slides.length) % slides.length);
  useEffect(() => {
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => go(i + 1), 4500);
    return () => clearTimeout(t);
  }, [i, paused]);
  let startX = 0;
  return (
    <section className="slider" aria-roledescription="carousel" aria-label="What you will do"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onTouchStart={(e) => (startX = e.touches[0].clientX)}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - startX; if (Math.abs(d) > 40) go(i + (d < 0 ? 1 : -1)); }}>
      <div className="track" style={{ transform: `translateX(-${i * 100}%)` }}>
        {slides.map((s, n) => (
          <article key={s.title} inert={n === i ? undefined : ''}>
            <img src={`/img/${s.img}.webp`} alt="" />
            <div><h2>{s.title}</h2><p>{s.text}</p></div>
          </article>
        ))}
      </div>
      <nav>
        <button onClick={() => go(i - 1)} aria-label="Previous slide">‹</button>
        {slides.map((s, n) => <button key={s.title} className={n === i ? 'dot on' : 'dot'} onClick={() => go(n)} aria-label={s.title} />)}
        <button onClick={() => go(i + 1)} aria-label="Next slide">›</button>
      </nav>
    </section>
  );
}
