import type { CSSProperties } from 'react';
import { CLIENTS } from '../lib/content';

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
    <ul className="clg-row" aria-hidden={hidden || undefined}>
      {CLIENTS.map((c) => (
        <li key={c.name} className="clg-card">
          <img src={`/logos/${c.file}`} alt={hidden ? '' : c.name} style={size(c.w, c.h) as CSSProperties} loading="eager" decoding="async" />
        </li>
      ))}
    </ul>
  );
}

/** Customer logos: a band right under the hero that drifts left to right in a seamless loop. */
export default function ClientLogos() {
  return (
    <section className="clg" id="customers" data-sec="customers" data-nav="customers" aria-label="Customers">
      <div className="clg-in">
        <div className="clg-head">
          <span className="clg-live"><i aria-hidden="true" />Our customers</span>
          <h2 className="clg-t">
            <b className="clg-n">{CLIENTS.length}</b>
            <span>manufacturers already working with Genessence</span>
          </h2>
        </div>
        <div className="clg-track">
          <div className="clg-belt">
            <Row />
            <Row hidden />
          </div>
        </div>
      </div>
    </section>
  );
}
