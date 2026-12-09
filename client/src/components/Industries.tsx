import { useState, type CSSProperties, type MouseEvent } from 'react';
import { INDUSTRY_GROUPS, INDUSTRY_LEAD } from '../lib/content';

type Group = (typeof INDUSTRY_GROUPS)[number];

/** 3D tilt + moving light that follow the pointer (written straight to CSS variables, no re-render). */
function tilt(e: MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty('--rx', ((0.5 - y) * 8).toFixed(2) + 'deg');
  el.style.setProperty('--ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
  el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
  el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
}
function untilt(e: MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  el.style.setProperty('--rx', '0deg');
  el.style.setProperty('--ry', '0deg');
}

/** One industry group: an orbit scene of its industries, then the readable list. */
function GroupCard({ g, index }: { g: Group; index: number }) {
  const [hot, setHot] = useState(-1);
  const n = g.industries.length;
  return (
    <article className={'ind3 rv d' + (index + 2)} data-rv="industries" onMouseMove={tilt} onMouseLeave={(e) => { untilt(e); setHot(-1); }}>
      <div className="ind3-in">
        <div className={'ind3-scene' + (hot >= 0 ? ' paused' : '')} aria-hidden="true">
          <span className="ind3-ring r1" />
          <span className="ind3-ring r2" />
          <div className="ind3-orbit" style={{ animationDelay: index * -6 + 's' } as CSSProperties}>
            {g.industries.map((ind, i) => (
              <span key={ind.label} className={'ind3-ob' + (i === hot ? ' hot' : '')} style={{ '--a': (360 / n) * i + 'deg' } as CSSProperties}>
                <span className="ind3-bub" style={{ animationDelay: index * -6 + 's' } as CSSProperties}>
                  <span className="ms">{ind.icon}</span>
                </span>
              </span>
            ))}
          </div>
          <span className="ind3-core">
            <span className="ms ind3-main">{g.icon}</span>
            {g.badges.map((b, i) => <span key={b} className={'ind3-badge b' + i}><span className="ms">{b}</span></span>)}
          </span>
        </div>

        <div className="ind3-body">
          <h3 className="ind3-t">{g.title}</h3>
          <ul className="ind3-list">
            {g.industries.map((ind, i) => (
              <li
                key={ind.label}
                className={i === hot ? 'hot' : ''}
                style={{ '--i': i } as CSSProperties}
                onMouseEnter={() => setHot(i)}
                onMouseLeave={() => setHot(-1)}
              >
                <span className="ms" aria-hidden="true">{ind.icon}</span>
                {ind.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

/** Industries: three 3D group cards with orbiting industry scenes, and a moving capability strip. */
export default function Industries() {
  const belt = [...INDUSTRY_LEAD, ...INDUSTRY_LEAD];
  return (
    <section className="sec s-grey ind3-sec" id="industries" data-sec="industries" data-nav="industries">
      <div className="wrap">
        <div className="sec-head" style={{ marginBottom: 40 }}>
          <div className="eyebrow rv" data-rv="industries">Industries</div>
          <h2 className="h2 rv d1" data-rv="industries">Built for complex manufacturing.</h2>
        </div>

        <div className="ind3-grid">
          {INDUSTRY_GROUPS.map((g, i) => <GroupCard key={g.id} g={g} index={i} />)}
        </div>

        <div className="ind3-lead rv d5" data-rv="industries">
          <span className="ind3-lead-k">Across every industry, we lead with</span>
          <div className="ind3-lead-track" aria-label={INDUSTRY_LEAD.join(', ')}>
            <div className="ind3-lead-belt" aria-hidden="true">
              {belt.map((l, i) => <em key={i}><span className="ms">bolt</span>{l}</em>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
