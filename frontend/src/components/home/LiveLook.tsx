import { useEffect, useState } from 'react';
import { VerdictChip } from '../Bits';
import { money } from '../../lib/format';
import { priceCheckFor, productById } from '../../lib/catalogue';
import type { Piece, Product } from '../../lib/types';
import { prefersStill, useInView } from '../../lib/useInView';

/**
 * "Buy the look for less". When the section comes into view the look builds itself: each piece
 * lands on the canvas (the last one dragged in by a cursor), its row lights up and gets its price
 * verdict, and the look total counts up, then drops to the best price. Replays each time you
 * scroll back to it.
 */
export function LiveLook({ products, pieces, total, best }: { products: Product[]; pieces: Piece[]; total: number; best: number }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  const still = prefersStill();
  const n = pieces.length;
  const [landed, setLanded] = useState(still ? n : 0);
  const [priced, setPriced] = useState(still);
  const [shown, setShown] = useState(still ? best : 0);

  useEffect(() => {
    if (still) return;
    if (!inView) { setLanded(0); setPriced(false); setShown(0); return; }
    const timers: number[] = [];
    for (let i = 1; i <= n; i++) timers.push(window.setTimeout(() => setLanded(i), 350 + i * 520 + (i === n ? 500 : 0)));
    timers.push(window.setTimeout(() => setPriced(true), 350 + n * 520 + 1500));
    return () => timers.forEach(clearTimeout);
  }, [inView, still, n]);

  // Running total of the pieces on the canvas, then the best-price total once everything is in.
  const running = products.slice(0, landed).reduce((s, p) => s + p.price, 0);
  const target = priced ? best : running;
  useEffect(() => {
    if (still) return;
    let raf = 0;
    const from = shown, t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 600);
      setShown(from + (target - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, still]);

  const last = pieces[n - 1];
  const dragging = landed === n - 1;

  return (
    <div ref={ref} className="look-feature">
      <div className={`look-canvas live-canvas ${landed === n ? 'is-done' : ''}`}>
        {pieces.map((pc, i) => {
          const p = productById(pc.productId)!;
          const isLast = i === n - 1;
          const on = i < landed;
          return (
            <img
              key={pc.id}
              src={p.imageUrl}
              alt={p.name}
              className={`lc-piece ${on ? 'is-on' : ''} ${isLast ? 'is-dragged' : ''}`}
              style={{ left: `${pc.x}%`, top: `${pc.y}%`, width: `${pc.w}%` }}
            />
          );
        })}
        {/* the cursor that drags the final piece in from the side */}
        <span className={`lc-cursor ${dragging ? 'is-dragging' : ''} ${landed === n ? 'is-done' : ''}`} style={{ '--x': `${last.x}%`, '--y': `${last.y}%` } as React.CSSProperties}>
          <svg width="22" height="22" viewBox="0 0 24 24"><path d="M5 3l14 7-6 2-2 6z" fill="#18181b" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
        </span>
        <span className="hand look-note lc-note" style={{ left: '6%', top: '8%' }}>
          Linen, for Saturday.
        </span>
        <span className="hand look-note lc-note lc-note-2" style={{ right: '6%', bottom: '6%' }}>
          linen does the work ↑
        </span>
        <span className="lc-count">{landed} / {n} pieces</span>
      </div>

      <div className="stack" style={{ gap: 20 }}>
        <span className="eyebrow">Buy the look for less</span>
        <h2 className="h1">
          One look. <span className="wink">Five pieces. One total.</span>
        </h2>
        <div className="look-list">
          {products.map((p, i) => (
            <div className={`row between lc-row ${i < landed ? 'is-on' : ''} ${i === landed - 1 && !priced ? 'is-live' : ''}`} key={p.id}>
              <span className="row" style={{ gap: 10 }}>
                <span className="brand-label" style={{ width: 84 }}>
                  {p.brand}
                </span>
                <span style={{ fontSize: 15 }}>{p.name}</span>
              </span>
              <span className="lc-verdict">
                <VerdictChip verdict={priceCheckFor(p).verdict} small />
              </span>
            </div>
          ))}
        </div>
        <div className="row between look-total">
          <span>
            Look total <span className={`strike lc-strike ${priced ? 'is-on' : ''}`}>{money(total)}</span>
          </span>
          <span className={`h3 lc-total ${priced ? 'is-best' : ''}`}>{money(Math.round(shown * 100) / 100)}</span>
        </div>
        <span className={`small lc-saving ${priced ? 'is-on' : ''}`}>Shopping each piece at its best new price saves {money(total - best)}.</span>
      </div>
    </div>
  );
}
