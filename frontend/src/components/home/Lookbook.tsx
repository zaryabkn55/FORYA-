import { useEffect, useRef, useState } from 'react';
import { prefersStill } from '../../lib/useInView';

/**
 * Featured looks. The section pins while you scroll down, and the scroll moves the row of looks
 * sideways. Each photo drifts slightly against its frame (parallax) and a counter tracks which look
 * is in front. Without scroll-driven motion (reduced motion or no JS layout yet) it's an ordinary
 * swipeable row.
 */
export type FeaturedLook = { src: string; moment: string; when: string; note: string; alt: string };

export function Lookbook({ looks, onPick }: { looks: FeaturedLook[]; onPick: (moment: string) => void }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [pinned] = useState(() => !prefersStill());
  const [height, setHeight] = useState<number>();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!pinned) return;
    const sec = section.current!, tr = track.current!;
    let travel = 0, raf = 0;

    const measure = () => {
      travel = Math.max(0, tr.scrollWidth - tr.parentElement!.clientWidth);
      setHeight(window.innerHeight + travel); // one pixel of scroll = one pixel sideways
      update();
    };
    const update = () => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const span = sec.offsetHeight - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      tr.style.transform = `translate3d(${-p * travel}px,0,0)`;
      tr.style.setProperty('--p', String(p * (looks.length - 1)));
      setActive(Math.round(p * (looks.length - 1)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(tr);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', measure); cancelAnimationFrame(raf); };
  }, [pinned, looks.length]);

  return (
    <section ref={section} className={`lookbook ${pinned ? 'is-pinned' : ''}`} style={pinned && height ? { height } : undefined} aria-label="Featured looks">
      <div className="lookbook-stage">
        <div className="container lookbook-head">
          <div>
            <span className="eyebrow">Featured looks</span>
            <h2 className="h1">
              Every moment <span className="wink">has a look.</span>
            </h2>
          </div>
          <div className="lookbook-count" aria-hidden>
            <span>{String(active + 1).padStart(2, '0')}</span> / {String(looks.length).padStart(2, '0')}
            <i style={{ transform: `scaleX(${(active + 1) / looks.length})` }} />
          </div>
        </div>
        <div className={`lookbook-viewport ${pinned ? '' : 'scroll-x'}`}>
          <div ref={track} className="lookbook-track">
            {looks.map((l, i) => (
              <button key={l.src} className={`lb-card ${i === active ? 'is-active' : ''}`} style={{ '--i': i } as React.CSSProperties} onClick={() => onPick(l.moment)}>
                <div className="lb-photo">
                  <img src={l.src} alt={l.alt} loading={i < 3 ? 'eager' : 'lazy'} />
                </div>
                <div className="lb-text">
                  <span className="lb-when">{l.when}</span>
                  <span className="h3">{l.moment}</span>
                  <span className="wink lb-note">{l.note}</span>
                </div>
                <span className="lb-cta">Style this moment →</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
