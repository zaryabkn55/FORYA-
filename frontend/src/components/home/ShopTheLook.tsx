import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { money } from '../../lib/format';
import { SHOP_THE_LOOK } from '../../lib/shopTheLook';
import { prefersStill, useInView } from '../../lib/useInView';
import { Wordmark } from '../Logo';

/**
 * "Shop the look". The canvas on the left builds the look: each piece is set down on the cream sheet
 * one by one (it drops in from above with a slight turn, its shadow tightening as it lands), and the
 * pieces drift with the pointer at different depths. On the right, each landing lights up its row, its
 * price counts up, its colour joins the bar showing where the money goes, and the total rolls up like
 * an odometer. Hovering or focusing a row, a bar segment or a piece links all three.
 * Plays again each time the section scrolls back into view.
 */
const LOOK = SHOP_THE_LOOK;
const STEP = 560; // ms between pieces landing
const TILT = [-7, 6, -5, 8, -6, 5, -8]; // start rotation per piece, so each lands from a slightly different angle

export function ShopTheLook() {
  const [ref, inView] = useInView<HTMLDivElement>(0.35);
  const canvasRef = useRef<HTMLDivElement>(null);
  const still = prefersStill();
  const pieces = LOOK.pieces;
  const n = pieces.length;
  const [landed, setLanded] = useState(still ? n : 0);
  const [hot, setHot] = useState<string | null>(null);

  useEffect(() => {
    if (still) return;
    if (!inView) {
      setLanded(0);
      return;
    }
    const timers = pieces.map((_, i) => window.setTimeout(() => setLanded(i + 1), 350 + i * STEP));
    return () => timers.forEach(clearTimeout);
  }, [inView, still, pieces]);

  const total = pieces.reduce((s, p) => s + p.price, 0);
  const running = pieces.slice(0, landed).reduce((s, p) => s + p.price, 0);
  const done = landed === n;
  const brands = new Set(pieces.map((p) => p.brand)).size;

  // Pointer parallax: written straight to CSS variables so moving the pointer never re-renders.
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== 'mouse') return;
    const el = canvasRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--px', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    el.style.setProperty('--py', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };
  const onLeave = () => {
    const el = canvasRef.current;
    el?.style.setProperty('--px', '0');
    el?.style.setProperty('--py', '0');
    setHot(null);
  };

  const hotPiece = pieces.find((p) => p.id === hot);
  const top2 = [...pieces].sort((a, b) => b.price - a.price).slice(0, 2);
  const share = (...ps: typeof pieces) => Math.round((ps.reduce((t, p) => t + p.price, 0) / total) * 100);
  const isAre = (p: (typeof pieces)[number]) => (p.kind.endsWith('s') ? 'are' : 'is');
  const caption = hotPiece
    ? `The ${hotPiece.brand} ${hotPiece.kind} ${isAre(hotPiece)} ${share(hotPiece)}% of the look.`
    : `The ${top2[0].brand} ${top2[0].kind} and the ${top2[1].brand} ${top2[1].kind} are ${share(...top2)}% of the look.`;

  return (
    <div ref={ref} className={`look-feature stl ${done ? 'is-done' : ''} ${hot && done ? 'has-hot' : ''}`}>
      <div className="stl-card">
        <div className="stl-head">
          <span className="stl-badge">
            <Wordmark size={15} /> <span>Canvas</span>
          </span>
          <span className="stl-count">
            {done ? (
              <span className="stl-complete">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                Look complete
              </span>
            ) : (
              `${landed} / ${n} pieces`
            )}
          </span>
        </div>
        <div ref={canvasRef} className="stl-canvas" onPointerMove={onMove} onPointerLeave={onLeave}>
          {pieces.map((p, i) => (
            <div
              key={p.id}
              className={`stl-piece ${i < landed ? 'is-on' : ''} ${hot === p.id ? 'is-hot' : ''}`}
              style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%`, '--d': p.depth, '--r0': `${TILT[i % TILT.length]}deg` } as CSSProperties}
              onPointerEnter={() => i < landed && setHot(p.id)}
              onPointerLeave={() => setHot(null)}
            >
              <img src={p.src} alt={p.alt} loading="lazy" style={{ aspectRatio: String(p.ratio) }} />
            </div>
          ))}
          <span className="hand stl-note">{LOOK.note}</span>
        </div>
      </div>

      <div className="stl-side">
        <span className="eyebrow">Shop the look</span>
        <h2 className="h1">
          One look. <span className="wink">Seven pieces. One total.</span>
        </h2>
        <p className="stl-moment">
          <strong>{LOOK.moment}</strong> · {LOOK.when}
        </p>

        <ol className="stl-list">
          {pieces.map((p, i) => (
            <li
              key={p.id}
              tabIndex={i < landed ? 0 : -1}
              className={`stl-row ${i < landed ? 'is-on' : ''} ${i === landed - 1 && !done ? 'is-live' : ''} ${hot === p.id ? 'is-hot' : ''}`}
              onPointerEnter={() => i < landed && setHot(p.id)}
              onPointerLeave={() => setHot(null)}
              onFocus={() => setHot(p.id)}
              onBlur={() => setHot(null)}
            >
              <i className="stl-swatch" style={{ background: p.colour }} />
              <span className="brand-label stl-brand">{p.brand}</span>
              <span className="stl-name">{p.name}</span>
              <span className="stl-price">{i < landed ? <CountUp to={p.price} /> : '—'}</span>
            </li>
          ))}
        </ol>

        <div className="stl-split" aria-hidden>
          <div className="stl-bar">
            {pieces.map((p, i) => (
              <span
                key={p.id}
                className={`stl-seg ${i < landed ? 'is-on' : ''} ${hot === p.id ? 'is-hot' : ''}`}
                style={{ flexGrow: p.price, background: p.colour, transitionDelay: `${i < landed ? 0.15 : 0}s` }}
                onPointerEnter={() => i < landed && setHot(p.id)}
                onPointerLeave={() => setHot(null)}
              />
            ))}
          </div>
          <span className={`small stl-caption ${done ? 'is-on' : ''}`}>{caption}</span>
        </div>

        <div className="stl-total">
          <span>
            Look total
            <span className="small stl-sub">
              {n} pieces · {brands} brands
            </span>
          </span>
          <Odometer value={running} label={money(total)} />
        </div>
      </div>
    </div>
  );
}

/** A price that counts up from zero when it first appears. */
function CountUp({ to }: { to: number }) {
  const [v, setV] = useState(prefersStill() ? to : 0);
  useEffect(() => {
    if (prefersStill()) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 520);
      setV(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{money(Math.round(v))}</>;
}

/** The total, with each digit rolling to its new value. */
function Odometer({ value, label }: { value: number; label: string }) {
  const text = money(Math.round(value));
  const chars = text.split('');
  return (
    <span className="stl-odo" aria-label={`Look total ${label}`}>
      {chars.map((c, i) => {
        const key = chars.length - i; // keyed from the right, so units stay units as the number grows
        if (!/\d/.test(c)) {
          return (
            <span key={`s${key}`} className="stl-odo-sym" aria-hidden>
              {c}
            </span>
          );
        }
        return (
          <span key={`d${key}`} className="stl-odo-col" aria-hidden>
            <span className="stl-odo-strip" style={{ transform: `translateY(${-Number(c) * 10}%)` }}>
              {'0123456789'.split('').map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
