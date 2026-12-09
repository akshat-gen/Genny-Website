import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { INDUSTRY_MENU, PLATFORM_MENU } from '../lib/content';
import { GROUPS, PRODUCTS, productPath, type GroupId } from '../lib/products';
import type { ScrollState } from '../hooks/useScrollState';
import Logomark from './Logomark';
import HashLink from './HashLink';

type MenuId = 'platform' | 'products' | 'industries';

const GROUP_ORDER: GroupId[] = ['cost', 'ops', 'dev', 'logistics', 'sustainability'];
const PLATFORM_SECTIONS = PLATFORM_MENU.map((m) => m.id);

/** Which header item to underline for the section currently under the header. */
function activeItem(nav: string): string {
  if (PLATFORM_SECTIONS.includes(nav)) return 'platform';
  if (nav === 'suite') return 'products';
  if (nav === 'industries') return 'industries';
  if (nav === 'customers') return 'customers';
  return '';
}

function Caret() {
  return <span className="ms nav-caret" aria-hidden="true">expand_more</span>;
}

/* ---------- dropdown panels ---------- */

function PlatformPanel({ close }: { close: () => void }) {
  return (
    <div className="dd-list">
      {PLATFORM_MENU.map((m) => (
        <HashLink key={m.id} id={m.id} className="dd-item" onClick={close}>
          <span className="dd-ic"><span className="ms" aria-hidden="true">{m.icon}</span></span>
          <span className="dd-tx"><b>{m.label}</b><em>{m.text}</em></span>
        </HashLink>
      ))}
    </div>
  );
}

function IndustriesPanel({ close }: { close: () => void }) {
  return (
    <div className="dd-list">
      {INDUSTRY_MENU.map((m) => (
        <HashLink key={m.label} id="industries" className="dd-item" onClick={close}>
          <span className="dd-ic"><span className="ms" aria-hidden="true">{m.icon}</span></span>
          <span className="dd-tx"><b>{m.label}</b><em>{m.text}</em></span>
        </HashLink>
      ))}
    </div>
  );
}

function ProductsPanel({ close }: { close: () => void }) {
  const [group, setGroup] = useState<GroupId>('cost');
  const items = PRODUCTS.filter((p) => p.group === group);
  return (
    <div className="mega">
      <div className="mega-rail">
        <HashLink id="suite" className="mega-feat" onClick={close}>
          <b>Sourcing360<span className="ms" aria-hidden="true">north_east</span></b>
          <em>The connected procurement platform · {PRODUCTS.length} modules</em>
        </HashLink>
        {GROUP_ORDER.map((g) => (
          <button
            key={g}
            type="button"
            className={'mega-g ' + (g === group ? 'on' : '')}
            onMouseEnter={() => setGroup(g)}
            onFocus={() => setGroup(g)}
            onClick={() => setGroup(g)}
            aria-pressed={g === group}
          >
            <b>{GROUPS[g].title}</b>
            <em>{GROUPS[g].blurb}</em>
          </button>
        ))}
      </div>
      <div className="mega-body" key={group}>
        <span className="mega-k">{GROUPS[group].title}</span>
        <div className="mega-grid">
          {items.map((p) => (
            <Link key={p.slug} to={productPath(p.slug)} className="dd-item" onClick={close}>
              <span className="dd-ic"><span className="ms" aria-hidden="true">{p.icon}</span></span>
              <span className="dd-tx">
                <b>{p.name}{p.short && <span className="dd-short"> · {p.short}</span>}{p.isNew && <span className="new-badge">New</span>}</b>
                <em>{p.tagline}</em>
              </span>
            </Link>
          ))}
        </div>
        <HashLink id="suite" className="mega-all" onClick={close}>See the full product suite<span className="ms" aria-hidden="true">arrow_forward</span></HashLink>
      </div>
    </div>
  );
}

const PANELS: Record<MenuId, { label: string; wide?: boolean; render: (close: () => void) => ReactNode }> = {
  platform: { label: 'Platform', render: (close) => <PlatformPanel close={close} /> },
  products: { label: 'Products', wide: true, render: (close) => <ProductsPanel close={close} /> },
  industries: { label: 'Industries', render: (close) => <IndustriesPanel close={close} /> }
};
const MENU_ORDER: MenuId[] = ['platform', 'products', 'industries'];

/* ---------- mobile accordion ---------- */

function MobileMenu({ close }: { close: () => void }) {
  const [open, setOpen] = useState<MenuId | null>(null);
  const toggle = (id: MenuId) => setOpen((o) => (o === id ? null : id));
  return (
    <div className="mnav">
      {MENU_ORDER.map((id) => (
        <div key={id} className={'mnav-sec ' + (open === id ? 'open' : '')}>
          <button type="button" className="mnav-h" aria-expanded={open === id} onClick={() => toggle(id)}>
            {PANELS[id].label}<span className="ms" aria-hidden="true">expand_more</span>
          </button>
          {open === id && (
            <div className="mnav-b">
              {id === 'platform' && PLATFORM_MENU.map((m) => (
                <HashLink key={m.id} id={m.id} onClick={close}>{m.label}</HashLink>
              ))}
              {id === 'industries' && INDUSTRY_MENU.map((m) => (
                <HashLink key={m.label} id="industries" onClick={close}>{m.label}</HashLink>
              ))}
              {id === 'products' && GROUP_ORDER.map((g) => (
                <div key={g} className="mnav-grp">
                  <span>{GROUPS[g].title}</span>
                  {PRODUCTS.filter((p) => p.group === g).map((p) => (
                    <Link key={p.slug} to={productPath(p.slug)} onClick={close}>
                      {p.name}{p.isNew && <span className="new-badge">New</span>}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      <HashLink id="customers" className="mnav-link" onClick={close}>Customers<span className="ms" aria-hidden="true">arrow_forward</span></HashLink>
      <a className="btn btn-p" href="#demo" onClick={close}>Request a Demo</a>
    </div>
  );
}

/* ---------- header ---------- */

export default function Header({ scroll }: { scroll: ScrollState }) {
  const [mobile, setMobile] = useState(false);
  const [open, setOpen] = useState<MenuId | null>(null);
  const closeTimer = useRef<number>(0);
  const navRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  const close = () => { window.clearTimeout(closeTimer.current); setOpen(null); setMobile(false); };
  const show = (id: MenuId) => { window.clearTimeout(closeTimer.current); setOpen(id); };
  // Small delay so the pointer can travel from the trigger into the panel.
  const hideSoon = () => { window.clearTimeout(closeTimer.current); closeTimer.current = window.setTimeout(() => setOpen(null), 160); };

  // Close on Escape, on a click outside the menu, and on navigation.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); };
    const onDown = (e: MouseEvent) => { if (!navRef.current?.contains(e.target as Node)) setOpen(null); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown); };
  }, [open]);
  useEffect(() => close(), [pathname]);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const active = activeItem(scroll.nav);

  return (
    <header className={'hdr ' + (scroll.scrolled ? 'scrolled' : '')}>
      <div className="wrap hdr-in">
        <HashLink className="brand" id="top" aria-label="Genessence — home">
          <Logomark />
          <span className="brand-t">
            <span className="wm">GEN<span className="ess">ESS</span>ENCE</span>
            <span className="tagl">Procurement Intelligence</span>
          </span>
        </HashLink>

        <nav className="nav" aria-label="Primary" ref={navRef} onMouseLeave={hideSoon}>
          {MENU_ORDER.map((id) => (
            <div key={id} className="nav-dd" onMouseEnter={() => show(id)}>
              <button
                type="button"
                className={'nav-t ' + (active === id ? 'on ' : '') + (open === id ? 'open' : '')}
                aria-expanded={open === id}
                aria-controls={'dd-' + id}
                onClick={() => (open === id ? setOpen(null) : show(id))}
              >
                {PANELS[id].label}<Caret />
              </button>
              {open === id && !PANELS[id].wide && (
                <div id={'dd-' + id} className="dd narrow" onMouseEnter={() => show(id)}>
                  {PANELS[id].render(close)}
                </div>
              )}
            </div>
          ))}
          <HashLink id="customers" className={'nav-t ' + (active === 'customers' ? 'on' : '')} onClick={close}>Customers</HashLink>

          {open && PANELS[open].wide && (
            <div id={'dd-' + open} className="dd wide" onMouseEnter={() => show(open)}>
              {PANELS[open].render(close)}
            </div>
          )}
        </nav>

        <div className="hdr-cta">
          <a className="btn btn-p btn-sm" href="#demo">Request a Demo</a>
          <button type="button" className="burger" aria-label="Toggle menu" aria-expanded={mobile} onClick={() => setMobile(!mobile)}>
            <span className="ms" aria-hidden="true">{mobile ? 'close' : 'menu'}</span>
          </button>
        </div>
      </div>
      {mobile && <MobileMenu close={close} />}
      <div className="prog" style={{ transform: `scaleX(${scroll.prog})` }} />
    </header>
  );
}
