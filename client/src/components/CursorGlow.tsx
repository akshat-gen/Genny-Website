import { useEffect, useRef } from 'react';
import { isStill } from '../lib/motion';

const MAX_SPARKS = 14;

/** True when the first opaque background under (x, y) is dark. */
function isDarkAt(x: number, y: number) {
  let el = document.elementFromPoint(x, y) as HTMLElement | null;
  while (el && el !== document.documentElement) {
    const m = getComputedStyle(el).backgroundColor.match(/rgba?\(([^)]+)\)/);
    if (m) {
      const [r, g, b, a = 1] = m[1].split(',').map(Number);
      if (a > 0.5) return 0.2126 * r + 0.7152 * g + 0.0722 * b < 110;
    }
    el = el.parentElement;
  }
  return false;
}
const SPARK_EVERY_MS = 90;
const SPARK_MIN_MOVE = 24;

/**
 * Cursor effect: a few tiny cyan sparkles follow the pointer everywhere; over
 * dark sections a soft cyan glow also eases after it. Light sections never get
 * a glow, so reading is never disturbed. Purely decorative:
 * never intercepts clicks, and is off on touch devices and with reduced motion.
 */
export default function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    if (!fine || isStill()) return;
    const glow = glowRef.current!;
    const layer = sparkRef.current!;

    let tx = innerWidth / 2, ty = innerHeight / 3, x = tx, y = ty;
    let raf = 0, visible = false, lastSpark = 0, lx = tx, ly = ty, dark = false, lastCheck = 0;

    const frame = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(frame) : 0;
    };

    const spark = (px: number, py: number) => {
      if (layer.childElementCount >= MAX_SPARKS) return;
      const s = document.createElement('i');
      if (!dark) s.className = 'on-light';
      const size = 1.5 + Math.random() * 1.5;
      s.style.cssText = `left:${px + (Math.random() - 0.5) * 18}px;top:${py + (Math.random() - 0.5) * 18}px;width:${size}px;height:${size}px;--dx:${(Math.random() - 0.5) * 30}px;--dy:${-10 - Math.random() * 26}px`;
      s.addEventListener('animationend', () => s.remove(), { once: true });
      layer.appendChild(s);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      if (!visible) { visible = true; x = tx; y = ty; glow.classList.add('on'); }
      if (!raf) raf = requestAnimationFrame(frame);
      const now = performance.now();
      // Only dark surfaces show the glow.
      if (now - lastCheck > 80) {
        lastCheck = now;
        const d = isDarkAt(tx, ty);
        if (d !== dark) { dark = d; glow.classList.toggle('cg-on-dark', d); }
      }
      // Sparkles everywhere: deeper cyan on light surfaces, light cyan on dark ones.
      if (now - lastSpark > SPARK_EVERY_MS && Math.hypot(tx - lx, ty - ly) > SPARK_MIN_MOVE) {
        lastSpark = now; lx = tx; ly = ty;
        spark(tx, ty);
      }
    };
    const onLeave = () => { visible = false; glow.classList.remove('on'); };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div className="cg-glow" ref={glowRef} aria-hidden="true"><span className="cg-d" /></div>
      <div className="cg-sparks" ref={sparkRef} aria-hidden="true" />
    </>
  );
}
