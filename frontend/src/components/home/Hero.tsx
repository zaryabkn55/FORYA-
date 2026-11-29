import { FormEvent, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../Icon';
import { Wordmark } from '../Logo';
import { img } from '../../lib/imagery';
import { prefersStill, useInView } from '../../lib/useInView';
import './hero.css';

/**
 * The top of the home page: the journal.
 *
 * On the left, the promise, and a "what's coming up?" box that types out the moment on the page
 * opposite. On the right, the journal itself: one page per moment, each a real look photographed
 * for it, with the plan clipped on, a note in the margin and FORya working through the brief
 * (weather, dress code, wardrobe, prices). Pages turn on their own; hovering holds the page,
 * and the index underneath jumps between them.
 */
type Page = {
  src: string;
  alt: string;
  moment: string;
  /** day and time, as written in the journal */
  when: string;
  temp: number;
  /** the dress code FORya reads from the moment */
  code: string;
  /** the margin note */
  note: string;
  pos?: string;
};

const PAGES: Page[] = [
  { src: img('edHero'), alt: 'A black blazer, white denim and an armful of Frieze, in Regent’s Park', moment: 'Frieze, Saturday', when: 'Sat · 12pm', temp: 15, code: 'Gallery casual', note: 'White denim, black everything else.', pos: '50% 28%' },
  { src: '/images/looks/look-01.webp', alt: 'A fitted brown knit dress with gold buttons and a gold bag, at night', moment: 'Drinks in Chelsea', when: 'Fri · 8pm', temp: 14, code: 'Smart, after dark', note: 'Gold buttons do the talking.' },
  { src: '/images/looks/look-02.webp', alt: 'A cream polka-dot mini dress with a black bag in Paris at dusk', moment: 'Paris, after dark', when: 'Sat · 9pm', temp: 21, code: 'Date night', note: 'Polka dots, rue de Rivoli.' },
  { src: '/images/looks/look-03.webp', alt: 'A leopard velvet jacket over black denim in a candle-lit bar', moment: 'The members’ club', when: 'Thu · 9pm', temp: 9, code: 'Club smart', note: 'Leopard, but make it velvet.' },
  { src: '/images/looks/look-04.webp', alt: 'A black satin halter dress by a yacht', moment: 'Lunch on the water', when: 'Sun · 1pm', temp: 27, code: 'Resort', note: 'Backless. Obviously.' },
  { src: '/images/looks/look-05.webp', alt: 'A black knit dress, sheer tights and knee-high boots', moment: 'Opera night', when: 'Wed · 7pm', temp: 6, code: 'Evening, polished', note: 'Knit dress, knee boots, done.' },
];

const N = PAGES.length;
const TURN = 6200; // ms a page stays open
const TYPE = 42; // ms per character in the moment box
const ROWS = ['weather', 'code', 'wardrobe', 'price'] as const;

export function Hero({ go, signedIn }: { go: (title: string) => void; signedIn: boolean }) {
  const still = prefersStill();
  const [stageRef, inView] = useInView<HTMLDivElement>(0.2);
  const [page, setPage] = useState(0);
  const [step, setStep] = useState(still ? 9 : 0); // how far FORya has got through this page
  const [hold, setHold] = useState(false);
  const [plan, setPlan] = useState('');
  const [typing, setTyping] = useState(true); // false once the visitor uses the box
  const [typed, setTyped] = useState(still ? PAGES[0].moment.length : 0);
  const p = PAGES[page];

  // One page: plan clipped on, note written, then the brief worked through row by row.
  useEffect(() => {
    if (still || !inView) return;
    setStep(0);
    setTyped(0);
    const t: number[] = [];
    const at = (ms: number, f: () => void) => t.push(window.setTimeout(f, ms));
    [...p.moment].forEach((_, k) => at(120 + k * TYPE, () => setTyped(k + 1)));
    const done = 120 + p.moment.length * TYPE;
    at(done + 150, () => setStep(1)); // up next card
    at(done + 500, () => setStep(2)); // margin note
    ROWS.forEach((_, k) => at(done + 900 + k * 420, () => setStep(3 + k)));
    at(done + 900 + ROWS.length * 420 + 200, () => setStep(9)); // look ready
    return () => t.forEach(clearTimeout);
  }, [page, inView, still, p.moment]);

  // Turn the page, unless someone is looking at it.
  useEffect(() => {
    if (still || !inView || hold) return;
    const id = window.setTimeout(() => setPage((k) => (k + 1) % N), TURN);
    return () => clearTimeout(id);
  }, [page, inView, hold, still]);

  const input = useRef<HTMLInputElement>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    go(plan);
  };
  const ghost = typing && !plan ? p.moment.slice(0, typed) : '';

  const rel = (k: number) => {
    const d = (k - page + N) % N;
    return d === 0 ? 'is-open' : d === 1 ? 'is-next' : d === 2 ? 'is-after' : d === N - 1 ? 'is-turned' : 'is-shelved';
  };

  return (
    <section className="container hero hj is-entering">
      <div className="hero-copy hj-copy">
        <span className="eyebrow hj-eyebrow">Your style journal for every moment</span>
        <h1 className="display hj-title">
          You've got{' '}
          <span className="hj-plans">
            plans.
            <svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden>
              <path d="M4 15 C 70 6, 150 5, 296 11 M 40 20 C 110 14, 190 13, 270 17" />
            </svg>
          </span>
          <br />
          <span className="wink">We've got the look.</span>
        </h1>
        <p className="lede">
          Tell FORya what's coming up. We'll style it around the weather, the dress code and what's already in your wardrobe, then check every price so
          you never overpay.
        </p>

        <form className="hero-input hj-input" onSubmit={submit}>
          <Icon name="calendar" size={20} />
          <span className="hj-field">
            <input
              ref={input}
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              onFocus={() => setTyping(false)}
              aria-label="What's your next moment?"
              placeholder={typing ? '' : "What's your next moment?"}
            />
            {ghost && (
              <span className="hj-ghost" aria-hidden>
                {ghost}
                <i className="hj-caret" />
              </span>
            )}
          </span>
          <button className="btn btn-primary">
            Style your moment <Icon name="arrowRight" size={18} />
          </button>
        </form>
        <p className="hand hj-aside">so long, ‘I’ve got nothing to wear’</p>
        {!signedIn && (
          <p className="small hj-login">
            Already planning?{' '}
            <Link to="/login" style={{ fontWeight: 600, color: 'var(--ink)' }}>
              Log in to see your moments
            </Link>
          </p>
        )}
      </div>

      <div
        ref={stageRef}
        className={`hj-stage ${step >= 9 ? 'is-ready' : ''}`}
        onMouseEnter={() => setHold(true)}
        onMouseLeave={() => setHold(false)}
        aria-roledescription="carousel"
        aria-label="Moments in a FORya journal"
      >
        <div className="hj-pages">
          {PAGES.map((pg, k) => (
            <figure key={pg.src} className={`hj-page ${rel(k)}`} style={{ '--tilt': `${[-3, 4, -5, 3, -4, 5][k]}deg` } as CSSProperties} aria-hidden={k !== page}>
              <div className="hj-photo">
                <img src={pg.src} alt={pg.alt} loading={k < 2 ? 'eager' : 'lazy'} style={{ objectPosition: pg.pos ?? '50% 30%' }} />
              </div>
              <figcaption>
                <span className="wink">{pg.moment}</span>
                <span className="hj-stamp">
                  {pg.when} · {pg.temp}°
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <span key={`n${page}`} className={`hand hj-note ${step >= 2 ? 'is-on' : ''}`}>
          {p.note}
        </span>

        <div key={`u${page}`} className={`hj-card hj-upnext ${step >= 1 ? 'is-on' : ''}`}>
          <span className="eyebrow hj-eyebrow">
            Up next <i className="hj-dot" />
          </span>
          <strong>{p.moment}</strong>
          <span className="small hj-weather">
            <Icon name={p.temp >= 13 ? 'sun' : 'cloud'} size={15} /> {p.temp}° · {p.when}
          </span>
        </div>

        <div className="hj-card hj-brief" aria-live="polite">
          <div className="hj-brief-head">
            <Wordmark size={15} />
            <span className={`hj-brief-state ${step >= 9 ? 'is-ready' : ''}`}>{step >= 9 ? 'Look ready' : 'Styling it…'}</span>
          </div>
          <ul>
            {ROWS.map((r, k) => (
              <li key={r} className={step >= 3 + k ? 'is-done' : ''}>
                <svg className="hj-tick" viewBox="0 0 20 20" aria-hidden>
                  <circle cx="10" cy="10" r="9" />
                  <path d="M6 10.4l2.7 2.6L14 7.6" />
                </svg>
                <span className="hj-row-label">{r === 'weather' ? 'The weather' : r === 'code' ? 'The dress code' : r === 'wardrobe' ? 'Your wardrobe' : 'Every price'}</span>
                <span className="hj-row-value">{r === 'weather' ? `${p.temp}°, ${p.when.split(' · ')[0]}` : r === 'code' ? p.code : r === 'wardrobe' ? 'yours first' : 'best price found'}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hj-index" role="tablist" aria-label="Pages">
          <span className="hj-count">
            {String(page + 1).padStart(2, '0')} <i>/</i> {String(N).padStart(2, '0')}
          </span>
          {PAGES.map((pg, k) => (
            <button
              key={pg.src}
              role="tab"
              aria-selected={k === page}
              aria-label={pg.moment}
              className={`hj-tab ${k === page ? 'is-on' : ''} ${k === page && !hold && !still ? 'is-running' : ''}`}
              style={{ '--turn': `${TURN}ms` } as CSSProperties}
              onClick={() => setPage(k)}
            >
              <i key={`${k}-${page}`} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
