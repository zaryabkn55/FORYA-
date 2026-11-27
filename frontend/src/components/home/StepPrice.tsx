import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { money } from '../../lib/format';
import type { PriceCheck, Product } from '../../lib/types';
import { prefersStill, useInView } from '../../lib/useInView';
import { RetailerLogo } from '../PriceCheck';

/**
 * Step 03 — "Pay the right price". The piece first appears on its own in the middle of the card,
 * then shrinks into its thumbnail as FORya starts checking retailers one by one (each price counts
 * up as it arrives). The rows then sort themselves so the best price rises to the top, and the
 * saving is called out. Loops while on screen.
 */
type Phase = 'idle' | 'intro' | 'dock' | 'checking' | 'sorted';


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
    // The piece on its own, then it docks into the thumbnail, then the price check runs.
    setArrived(0);
    setPhase('intro');
    // (the first 350ms let the previous round fade out before the piece comes in)
    at(2250, () => setPhase('dock'));
    at(3100, () => setPhase('checking'));
    const t0 = 3400;
    offers.forEach((_, n) => at(t0 + n * 650, () => setArrived(n + 1)));
    at(t0 + offers.length * 650 + 300, () => setPhase('sorted'));
    at(t0 + offers.length * 650 + 4200, () => setCycle((c) => c + 1));
    return () => timers.forEach(clearTimeout);
  }, [inView, still, cycle, offers]);

  // Docking: measure where the thumbnail is and send the big image there.
  const heroImg = useRef<HTMLImageElement>(null);
  const thumb = useRef<HTMLImageElement>(null);
  const [dock, setDock] = useState<CSSProperties>({});
  useLayoutEffect(() => {
    if (phase !== 'dock') {
      if (phase === 'intro') setDock({});
      return;
    }
    const h = heroImg.current?.getBoundingClientRect();
    const t = thumb.current?.getBoundingClientRect();
    if (!h || !t || !h.height) return;
    const k = h.width / (heroImg.current!.offsetWidth || h.width); // any scaling on the page around the card
    const pad = parseFloat(getComputedStyle(thumb.current!).paddingTop) || 0;
    const inner = t.height - 2 * pad * k; // inside the thumbnail's padding
    const s = Math.min(inner / h.height, inner / h.width);
    const dx = (t.left + t.width / 2 - (h.left + h.width / 2)) / k;
    const dy = (t.top + t.height / 2 - (h.top + h.height / 2)) / k;
    setDock({ transform: `translate(${dx}px, ${dy}px) scale(${s})` });
  }, [phase]);

  return (
    <div ref={ref} className={`step-art sp-art is-${phase}`} aria-label={`Price check: best price ${money(best.price)} at ${best.retailer}`}>
      {!still && (
        <div className="sp-hero" aria-hidden>
          <img ref={heroImg} src={product.imageUrl} alt="" style={dock} />
          <div className="sp-hero-label">
            {brandMark ? <img className="sp-hero-mark" src={brandMark} alt="" /> : <span className="brand-label">{product.brand}</span>}
            <span>{product.name}</span>
          </div>
        </div>
      )}
      <div className="sp-head">
        <div className="sp-shot">
          <img ref={thumb} className="sp-thumb" src={product.imageUrl} alt="" />
        </div>
        <div className="sp-info">
          {brandMark ? (
            <img className="sp-brandmark" src={brandMark} alt={product.brand} />
          ) : (
            <span className="brand-label sp-brand">
              <RetailerLogo name={product.brand} logo={check.offers.find((o) => o.retailer === product.brand)?.logo} size={18} />
              {product.brand}
            </span>
          )}
          <span className="sp-name">{product.name}</span>
          <span className="sp-status">
            {phase === 'sorted' || still ? (
              'Best price found'
            ) : (
              <>
                <i className="sp-spin" /> Checking {offers.length} sellers
              </>
            )}
          </span>
          <span className="sp-saving">
            <b>{saving}%</b> below {product.brand}’s price
          </span>
        </div>
      </div>

      <div className="sp-rows" style={{ '--n': offers.length } as CSSProperties}>
        {offers.map((o, i) => {
          const pos = phase === 'sorted' ? sortedIdx.indexOf(i) : i;
          const isBest = phase === 'sorted' && o === best;
          return (
            <div key={o.retailer + i} className={`sp-row ${i < arrived ? 'is-in' : ''} ${isBest ? 'is-best' : ''}`} style={{ '--pos': pos } as CSSProperties}>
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
