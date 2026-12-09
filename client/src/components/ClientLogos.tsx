import { useEffect, useRef, type CSSProperties } from 'react';
import { CLIENTS } from '../lib/content';
import { isStill } from '../lib/motion';

// Optical sizing: give every logo roughly the same visual area, so a wide
// wordmark and a square emblem read as equally prominent.
const AREA = 5200;
const MAX_W = 176, MAX_H = 64;
function size(w: number, h: number) {
  const r = w / h;
  let height = Math.sqrt(AREA / r);
  let width = height * r;
  if (width > MAX_W) { width = MAX_W; height = width / r; }
  if (height > MAX_H) { height = MAX_H; width = height * r; }
  return { width: Math.round(width), height: Math.round(height) };
}

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="clx-row" aria-hidden={hidden || undefined}>
      {CLIENTS.map((c) => (
        <li key={c.name} className="clx-card">
          <img src={`/logos/${c.file}`} alt={hidden ? '' : c.name} style={size(c.w, c.h) as CSSProperties} loading="eager" decoding="async" />
        </li>
      ))}
    </ul>
  );
}

/**
 * "Our Clientele": a centred title over a band of logos drifting left to right.
 * Each logo comes into focus (full colour, slightly larger) as it passes the
 * centre of the band, so the clients are showcased one after another.
 */
export default function ClientLogos() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || isStill()) return;
    const cards = Array.from(track.querySelectorAll<HTMLElement>('.clx-card'));
    let raf = 0, visible = true;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const t = track.getBoundingClientRect();
      const mid = t.left + t.width / 2;
      const reach = Math.max(260, t.width * 0.32);
      for (const c of cards) {
        const r = c.getBoundingClientRect();
        const d = Math.min(1, Math.abs(r.left + r.width / 2 - mid) / reach);
        const f = 1 - d * d * (3 - 2 * d); // smoothstep: 1 at centre, 0 at the edge of reach
        c.style.setProperty('--f', f.toFixed(3));
      }
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(track);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  return (
    <section className="clx" id="customers" data-sec="customers" data-nav="customers" aria-label="Our clientele">
      <div className="wrap">
        <h2 className="clx-t"><span>Our Clientele</span></h2>
        <div className="clx-track" ref={trackRef}>
          <div className="clx-belt">
            <Row />
            <Row hidden />
          </div>
        </div>
      </div>
    </section>
  );
}
