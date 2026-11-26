import { FormEvent, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Photo } from '../components/Photo';
import { PriceCheck } from '../components/PriceCheck';
import { StepMoment } from '../components/home/StepMoment';
import { StepLook } from '../components/home/StepLook';
import { StepPrice } from '../components/home/StepPrice';
import { Lookbook, type FeaturedLook } from '../components/home/Lookbook';
import { LiveLook } from '../components/home/LiveLook';
import { CATALOGUE, bestNewPrice, priceCheckFor, productById } from '../lib/catalogue';
import { SHOWCASE_CHECK, SHOWCASE_PIECE, STEP_CHECK, STEP_PIECE } from '../lib/showcase';
import { money } from '../lib/format';
import { img } from '../lib/imagery';
import { buildLook } from '../lib/layout';
import { useSession } from '../lib/session';
import { useReveal } from '../lib/useReveal';
import './home.css';
import './home-motion.css';

const PROMPTS = ['Wedding on Saturday', 'Job interview', 'Dinner in Mayfair', 'Lisbon weekend'];

// Featured looks for the pinned lookbook. Photos live in public/images/looks.
const LOOKS: FeaturedLook[] = [
  { src: '/images/looks/look-01.webp', moment: 'Drinks in Chelsea', when: 'Fri · 8pm · 14°', note: 'Gold buttons do the talking.', alt: 'A fitted brown knit dress with gold buttons and a gold bag, at night' },
  { src: '/images/looks/look-02.webp', moment: 'Paris, after dark', when: 'Sat · 9pm · 21°', note: 'Polka dots, rue de Rivoli.', alt: 'A cream polka-dot mini dress with a black bag in Paris at dusk' },
  { src: '/images/looks/look-03.webp', moment: 'The members’ club', when: 'Thu · 9pm · 9°', note: 'Leopard, but make it velvet.', alt: 'A leopard velvet jacket over black denim in a candle-lit bar' },
  { src: '/images/looks/look-04.webp', moment: 'Lunch on the water', when: 'Sun · 1pm · 27°', note: 'Backless. Obviously.', alt: 'A black satin halter dress by a yacht' },
  { src: '/images/looks/look-05.webp', moment: 'Opera night', when: 'Wed · 7pm · 6°', note: 'Knit dress, knee boots, done.', alt: 'A black knit dress, sheer tights and knee-high boots' },
  { src: '/images/looks/look-06.webp', moment: 'Sunday errands', when: 'Sun · 11am · 11°', note: 'Off duty, on purpose.', alt: 'A navy half-zip jumper, leggings and trainers on a London street' },
  { src: '/images/looks/look-07.webp', moment: 'Brunch in Mayfair', when: 'Sat · 11am · 12°', note: 'Shearling season starts here.', alt: 'A black jacket with a shearling collar over jeans in Mayfair' },
  { src: '/images/looks/look-08.webp', moment: 'A week in the Dolomites', when: '6 days · 22°', note: 'Pack light, look right.', alt: 'A light gilet, pink tee and cargo trousers by an alpine lake' },
];

// Brands in the FORYA catalogue, high street and luxury alternating.
const BRANDS: { key: string; name: string }[] = [
  { key: 'zara', name: 'Zara' }, { key: 'loro-piana', name: 'Loro Piana' }, { key: 'hm', name: 'H&M' }, { key: 'sandro', name: 'Sandro' },
  { key: 'dior', name: 'Dior' }, { key: 'cos', name: 'COS' }, { key: 'moncler', name: 'Moncler' }, { key: 'asos', name: 'ASOS' },
  { key: 'massimo-dutti', name: 'Massimo Dutti' }, { key: 'uniqlo', name: 'Uniqlo' }, { key: 'allsaints', name: 'AllSaints' }, { key: 'farfetch', name: 'Farfetch' },
];

const WEDDING = ['p-linen-shirt', 'p-linen-blazer', 'p-linen-trousers', 'p-leather-belt', 'p-suede-loafers'];

export default function Home() {
  const { user } = useSession();
  const navigate = useNavigate();
  useReveal();
  const [plan, setPlan] = useState('');

  const go = (title: string) => {
    const q = title.trim() ? `&title=${encodeURIComponent(title.trim())}` : '';
    navigate(user ? `/moments?new=1${q}` : `/register?next=${encodeURIComponent(`/moments?new=1${q}`)}`);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    go(plan);
  };

  // The piece tagged on the hero shot: the black top-handle bag she is carrying.
  const heroPiece = productById('px-bottega-veneta-women-blacktote')!;
  const heroCheck = useMemo(() => priceCheckFor(heroPiece), [heroPiece]);

  const look = useMemo(() => {
    const products = WEDDING.map((id) => productById(id)!);
    const pieces = buildLook(products);
    const total = products.reduce((s, p) => s + p.price, 0);
    const best = products.reduce((s, p) => s + Math.min(p.price, bestNewPrice(priceCheckFor(p))), 0);
    return { products, pieces, total, best };
  }, []);

  return (
    <div className="home">
      {/* Hero ------------------------------------------------------------------------------ */}
      <section className="container hero is-entering">
        <div className="hero-copy">
          <span className="eyebrow">Your style journal for every moment</span>
          <h1 className="display">
            You've got plans.
            <br />
            <span className="wink">We've got the look.</span>
          </h1>
          <p className="lede">
            Tell FORYA what's coming up. We'll style it around the weather, the dress code and what's already in your wardrobe, then check every price
            so you never overpay.
          </p>

          <form className="hero-input" onSubmit={submit}>
            <Icon name="calendar" size={20} />
            <input value={plan} onChange={(e) => setPlan(e.target.value)} placeholder="What's your next moment?" aria-label="What's your next moment?" />
            <button className="btn btn-primary">
              Style it <Icon name="arrowRight" size={18} />
            </button>
          </form>
          <div className="row wrap" style={{ gap: 8 }}>
            {PROMPTS.map((p) => (
              <button key={p} className="chip" onClick={() => go(p)}>
                {p}
              </button>
            ))}
          </div>
          {!user && (
            <p className="small" style={{ margin: 0 }}>
              Already planning?{' '}
              <Link to="/login" style={{ fontWeight: 600, color: 'var(--ink)' }}>
                Log in to see your moments
              </Link>
            </p>
          )}
        </div>

        <div className="hero-art">
          <Photo src={img('edHero')} alt="A black blazer, white denim and an armful of Frieze, London" className="hero-photo" eager position="50% 35%" />
          <div className="float-card float-moment">
            <span className="eyebrow">Up next</span>
            <div className="h4">The art fair, Saturday.</div>
            <div className="row small" style={{ gap: 6 }}>
              <Icon name="sun" size={15} /> 15° · Regent's Park
            </div>
          </div>
          <div className="float-card float-price">
            <img src={heroPiece.imageUrl} alt="" />
            <div className="stack" style={{ gap: 4 }}>
              <span className="brand-label">{heroPiece.brand}</span>
              <span className="h4" style={{ fontSize: 14 }}>
                {heroPiece.name}
              </span>
              <span className="small">
                Best price <strong style={{ color: 'var(--ink)' }}>{money(heroCheck.best.price)}</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Brand strip ----------------------------------------------------------------------- */}
      <section className="brand-strip">
        <div className="container row" style={{ gap: 20, alignItems: 'center' }}>
          <span className="eyebrow" style={{ flexShrink: 0 }}>Styled from</span>
          <div className="marquee">
            <div className="marquee-track">
              {[0, 1].map((pass) => (
                <div className="marquee-set" key={pass} aria-hidden={pass === 1}>
                  {BRANDS.map((b) => (
                    <img key={b.key} className={`brand-logo brand-logo-${b.key}`} src={`/images/brands/${b.key}.webp`} alt={pass === 0 ? b.name : ''} loading="lazy" />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works ---------------------------------------------------------------------- */}
      <section className="section container" id="how">
        <div className="section-intro" data-reveal>
          <span className="eyebrow">How it works</span>
          <h2 className="h1">
            Three steps. <span className="wink">Zero panic.</span>
          </h2>
        </div>
        <div className="steps" data-reveal-stagger>
          <article className="step">
            <StepMoment />
            <span className="step-num">01</span>
            <h3 className="h3">Add your moment</h3>
            <p className="body">Type it in or sync your calendar. We pull in the date, the place and the forecast.</p>
          </article>
          <article className="step">
            <StepLook />
            <span className="step-num">02</span>
            <h3 className="h3">Build the look</h3>
            <p className="body">Drag pieces onto your canvas. Mix what you own with what you've saved, high street to high end.</p>
          </article>
          <article className="step">
            <StepPrice product={STEP_PIECE} check={STEP_CHECK} />
            <span className="step-num">03</span>
            <h3 className="h3">Pay the right price</h3>
            <p className="body">Every piece gets a price check across retailers and resale, so you know when to buy and where.</p>
          </article>
        </div>
      </section>

      {/* Featured looks: pinned, scroll-driven lookbook ------------------------------------ */}
      <Lookbook looks={LOOKS} onPick={(m) => go(m)} />

      {/* Price check ----------------------------------------------------------------------- */}
      <section className="price-feature" id="price-check" data-reveal>
        <div className="container price-feature-grid">
          <div className="stack" style={{ gap: 20 }}>
            <span className="eyebrow">Price check</span>
            <h2 className="h1">
              Love it. <span className="wink">Don't overpay for it.</span>
            </h2>
            <p className="lede">
              FORYA compares the same piece across retailers and pre-owned marketplaces, tells you if the price is good, typical or high, and shows you
              the cheapest way to get it.
            </p>
            <ul className="ticks">
              <li>
                <Icon name="check" size={18} stroke={2} /> Verdicts on every piece, not just sale items
              </li>
              <li>
                <Icon name="check" size={18} stroke={2} /> New and pre-owned, side by side
              </li>
              <li>
                <Icon name="check" size={18} stroke={2} /> Price the whole look, then buy it for less
              </li>
            </ul>
          </div>
          <PriceCheck product={SHOWCASE_PIECE} check={SHOWCASE_CHECK} pinAt={SHOWCASE_CHECK.best.price} />
        </div>
      </section>

      {/* Buy the look for less ------------------------------------------------------------- */}
      <section className="section container">
        <LiveLook products={look.products} pieces={look.pieces} total={look.total} best={look.best} />
      </section>

      {/* Wardrobe -------------------------------------------------------------------------- */}
      <section className="container" style={{ paddingBottom: 96 }}>
        <div className="wardrobe-feature" data-reveal>
          <Photo src={img('edBand')} alt="A cardigan, a pleated skirt and a suede bag on a city street" className="wardrobe-photo" position="62% 40%" />
          <div className="wardrobe-copy">
            <span className="eyebrow" style={{ color: 'var(--ink-soft)' }}>
              Wardrobe & journal
            </span>
            <h2 className="h1">
              Wear what <span className="wink">you've got.</span>
            </h2>
            <p className="body" style={{ color: 'var(--ink-soft)' }}>
              Tell us what you own and we'll style it first. Log your fits, count your wears, and see what's actually earning its place.
            </p>
            <Link to={user ? '/wardrobe' : '/register'} className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
              {user ? 'Open your wardrobe' : 'Start your wardrobe'} <Icon name="arrowRight" size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Discover teaser ------------------------------------------------------------------- */}
      <section className="container" style={{ paddingBottom: 96 }}>
        <div className="row between wrap" style={{ alignItems: 'flex-end', marginBottom: 24, gap: 16 }}>
          <h2 className="h2">
            New this week <span className="wink">for ya.</span>
          </h2>
          <Link to="/discover" className="btn btn-quiet btn-sm">
            See everything <Icon name="arrowRight" size={16} />
          </Link>
        </div>
        <div className="teaser-grid">
          {CATALOGUE.filter((p) => p.isNew).map((p) => (
            <Link to="/discover" key={p.id} className="teaser">
              <div className="pcard-media">
                <img src={p.imageUrl} alt={p.name} loading="lazy" />
              </div>
              <span className="brand-label">{p.brand}</span>
              <span className="pcard-name">{p.name}</span>
              <span className="price">{money(p.price)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA ------------------------------------------------------------------------------- */}
      <section className="container" style={{ paddingBottom: 96 }}>
        <div className="cta">
          <h2 className="display" style={{ fontSize: 'clamp(40px, 6vw, 76px)' }}>
            What's the <span className="wink">plan?</span>
          </h2>
          <p className="lede" style={{ color: 'rgba(246,245,242,.72)', textAlign: 'center' }}>
            Free to start. Add your first moment in under a minute.
          </p>
          <button className="btn btn-lg" style={{ background: 'var(--paper)', color: 'var(--ink)' }} onClick={() => go('')}>
            Get started <Icon name="arrowRight" size={18} />
          </button>
        </div>
      </section>
    </div>
  );
}
