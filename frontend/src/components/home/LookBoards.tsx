import { useEffect, useState } from 'react';
import { money } from '../../lib/format';
import type { LookBoard } from '../../lib/lookBoards';
import { prefersStill, useInView } from '../../lib/useInView';
import { Wordmark } from '../Logo';

/**
 * "Shop the look": one card per look. When a card comes into view its pieces land on the canvas one by
 * one, each landing lights up its row in the list underneath, and the look total counts up as they
 * arrive. Plays again each time the card scrolls back into view.
 */
export function LookBoards({ looks }: { looks: LookBoard[] }) {
  return (
    <div className="lb-grid">
      {looks.map((look) => (
        <Board key={look.id} look={look} />
      ))}
    </div>
  );
}

const STEP = 520; // ms between pieces landing

function Board({ look }: { look: LookBoard }) {
  const [ref, inView] = useInView<HTMLElement>(0.35);
  const still = prefersStill();
  const n = look.pieces.length;
  const [landed, setLanded] = useState(still ? n : 0);

  useEffect(() => {
    if (still) return;
    if (!inView) {
      setLanded(0);
      return;
    }
    const timers = look.pieces.map((_, i) => window.setTimeout(() => setLanded(i + 1), 300 + i * STEP));
    return () => timers.forEach(clearTimeout);
  }, [inView, still, n, look.pieces]);

  const total = look.pieces.reduce((s, p) => s + p.price, 0);
  const running = look.pieces.slice(0, landed).reduce((s, p) => s + p.price, 0);
  const shown = useCount(running, still);
  const done = landed === n;

  return (
    <article ref={ref} className={`lb ${done ? 'is-done' : ''}`} aria-label={`${look.label}: ${n} pieces, ${money(total)} in total`}>
      <div className="lb-head">
        <span className="lb-badge">
          <Wordmark size={15} /> <span>Canvas</span>
        </span>
        <span className="lb-count">
          {landed} / {n} pieces
        </span>
      </div>

      <div className="lb-canvas">
        {look.pieces.map((p, i) => (
          <img
            key={p.id}
            src={p.src}
            alt={p.alt}
            loading="lazy"
            className={`lb-piece ${i < landed ? 'is-on' : ''}`}
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%`, aspectRatio: String(p.ratio) }}
          />
        ))}
        {look.note && <span className="hand lb-note">{look.note} ↑</span>}
      </div>

      <div className="lb-meta">
        <span className="lb-label">{look.label}</span>
        <span className="lb-moment">{look.moment}</span>
      </div>

      <ol className="lb-list">
        {look.pieces.map((p, i) => (
          <li key={p.id} className={`lb-row ${i < landed ? 'is-on' : ''} ${i === landed - 1 && !done ? 'is-live' : ''}`}>
            <span className="brand-label lb-brand">{p.brand}</span>
            <span className="lb-name">{p.name}</span>
            <span className="lb-price">{money(p.price)}</span>
          </li>
        ))}
      </ol>
      <div className="lb-total">
        <span>Look total</span>
        <span className="lb-sum">{money(Math.round(shown * 100) / 100)}</span>
      </div>
    </article>
  );
}

/** Eases a number towards its target. */
function useCount(target: number, still: boolean) {
  const [v, setV] = useState(target);
  useEffect(() => {
    if (still) {
      setV(target);
      return;
    }
    let raf = 0;
    const from = v;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 450);
      setV(from + (target - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, still]);
  return v;
}
