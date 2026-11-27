import { useEffect, useMemo, useState } from 'react';
import { money } from '../../lib/format';
import type { PriceCheck, Product } from '../../lib/types';
import { prefersStill, useInView } from '../../lib/useInView';
import { RetailerLogo } from '../PriceCheck';

/**
 * Step 03 — "Pay the right price". FORya checks retailers one by one (each price counts up as it
 * arrives), then the rows sort themselves so the best price rises to the top, and the saving is
 * called out. Loops while on screen.
 */
type Phase = 'idle' | 'checking' | 'sorted';

const ROW = 46; // px between rows

/** `brandMark`: the brand's wordmark, shown in place of its name at the top of the card. */
export function StepPrice({ product, check, brandMark }: { product: Product; check: PriceCheck; brandMark?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const still = prefersStill();

  // Show the brand's own price first and the cheapest last, so sorting has somewhere to go.
  const offers = useMemo(() => {
    const own = check.offers.find((o) => o.retailer === product.brand) ?? check.offers[check.offers.length - 1];
    // the three cheapest other sellers, shown most expensive first
    const rest = check.offers.filter((o) => o !== own).sort((a, b) => a.price - b.price).slice(0, 3).reverse();
    return [own, ...rest];
  }, [check, product.brand]);
  const sortedIdx = useMemo(() => [...offers].map((o, i) => [o.price, i] as const).sort((a, b) => a[0] - b[0]).map(([, i]) => i), [offers]);
  const best = offers[sortedIdx[0]];
  const saving = Math.round((1 - best.price / product.price) * 100);

  const [phase, setPhase] = useState<Phase>(still ? 'sorted' : 'idle');
  const [arrived, setArrived] = useState(still ? offers.length : 0);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!inView || still) return;
    const timers: number[] = [];
    const at = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
    // Fade the rows out first, then put them back in checking order, so they never cross mid-fade.
    setArrived(0);
    at(380, () => setPhase('checking'));
    const t0 = 880;
    offers.forEach((_, n) => at(t0 + n * 650, () => setArrived(n + 1)));
    at(t0 + offers.length * 650 + 300, () => setPhase('sorted'));
    at(t0 + offers.length * 650 + 4200, () => setCycle((c) => c + 1));
    return () => timers.forEach(clearTimeout);
  }, [inView, still, cycle, offers]);

  return (
    <div ref={ref} className={`step-art sp-art is-${phase}`} aria-label={`Price check: best price ${money(best.price)} at ${best.retailer}`}>
      <div className="sp-head">
        <img src={product.imageUrl} alt="" />
        <div>
          {brandMark ? (
            <img className="sp-brandmark" src={brandMark} alt={product.brand} />
          ) : (
            <span className="brand-label sp-brand">
              <RetailerLogo name={product.brand} logo={check.offers.find((o) => o.retailer === product.brand)?.logo} size={18} />
              {product.brand}
            </span>
          )}
          <span className="sp-name">{product.name}</span>
        </div>
        <span className="sp-status">
          {phase === 'sorted' ? (
            'Best price found'
          ) : (
            <>
              <i className="sp-spin" /> Checking {offers.length} sellers
            </>
          )}
        </span>
      </div>

      <div className="sp-rows" style={{ height: offers.length * ROW }}>
        {offers.map((o, i) => {
          const pos = phase === 'sorted' ? sortedIdx.indexOf(i) : i;
          const isBest = phase === 'sorted' && o === best;
          return (
            <div key={o.retailer + i} className={`sp-row ${i < arrived ? 'is-in' : ''} ${isBest ? 'is-best' : ''}`} style={{ transform: `translateY(${pos * ROW}px)` }}>
              <span className="sp-retailer">
                <RetailerLogo name={o.retailer} logo={o.logo} size={20} />
                {o.retailer}
                {o.kind === 'resale' && <span className="sp-kind">Pre-owned</span>}
                {isBest && <span className="badge badge-ink sp-best">Best</span>}
              </span>
              <span className="price">{i < arrived ? <CountUp to={o.price} key={cycle} /> : <i className="sp-shimmer" />}</span>
            </div>
          );
        })}
      </div>

      <div className="sp-saving">
        You save <b>{saving}%</b> against the brand’s own price
      </div>
    </div>
  );
}

function CountUp({ to }: { to: number }) {
  const [v, setV] = useState(prefersStill() ? to : 0);
  useEffect(() => {
    if (prefersStill()) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 550);
      setV(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{money(to >= 200 ? Math.round(v) : Math.round(v * 100) / 100)}</>;
}
