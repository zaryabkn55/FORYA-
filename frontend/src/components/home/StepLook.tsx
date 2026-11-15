import { useEffect, useState } from 'react';
import { img, type ImageKey } from '../../lib/imagery';
import { prefersStill, useInView } from '../../lib/useInView';

/**
 * Step 02 — "Build the look". Starts on the finished outfit, tags each piece on her, then lifts
 * the pieces out of the photo onto a FORya canvas: the flat lay the look was built from. The photo
 * shrinks to a pinned polaroid in the corner. Then it plays back the other way.
 */
type Piece = { key: ImageKey; label: string; at: [number, number]; to: [number, number]; w: number; tilt: number; left?: boolean };

// `at` = where the piece is in the photo, `to` = where it lands on the canvas (both % of the frame).
const PIECES: Piece[] = [
  { key: 'stripeLinenShirt', label: 'Striped shirt', left: true, at: [49, 50], to: [50, 33], w: 25, tilt: -2 },
  { key: 'rollneck', label: 'Knit, on the shoulders', at: [63, 37], to: [79, 31], w: 21, tilt: 4 },
  { key: 'leatherBelt', label: 'Leather belt', left: true, at: [44, 67], to: [24, 67], w: 15, tilt: -6 },
  { key: 'darkJeans', label: 'Dark denim', left: true, at: [37, 83], to: [50, 74], w: 19, tilt: 1 },
  { key: 'blackShoulderBag', label: 'Bag', at: [52, 91], to: [79, 72], w: 18, tilt: 5 },
];

type Phase = 'photo' | 'tag' | 'canvas';
const TIMELINE: [Phase, number][] = [
  ['photo', 1200],
  ['tag', 2600],
  ['canvas', 4400],
  ['tag', 900],
];

export function StepLook() {
  const [ref, inView] = useInView<HTMLDivElement>();
  const still = prefersStill();
  const [i, setI] = useState(0);
  const phase: Phase = still ? 'canvas' : TIMELINE[i][0];

  useEffect(() => {
    if (!inView || still) return;
    const id = window.setTimeout(() => setI((n) => (n + 1) % TIMELINE.length), TIMELINE[i][1]);
    return () => window.clearTimeout(id);
  }, [i, inView, still]);

  return (
    <div ref={ref} className={`step-art sl-art is-${phase}`} aria-label="A striped shirt, knit, belt, dark denim and a bag, broken down from the outfit onto a FORya canvas">
      <div className="sl-grid" />
      <div className="sl-photo">
        <img src={img('edStyling')} alt="" loading="lazy" />
      </div>

      {PIECES.map((p, n) => (
        <div
          key={p.key}
          className={`sl-tag ${p.left ? 'is-left' : ''}`}
          style={{ left: `${p.at[0]}%`, top: `${p.at[1]}%`, transitionDelay: phase === 'tag' ? `${n * 0.32}s` : '0s' }}
        >
          <i />
          <span>{p.label}</span>
        </div>
      ))}

      {PIECES.map((p, n) => {
        const on = phase === 'canvas';
        const [x, y] = on ? p.to : p.at;
        return (
          <img
            key={p.key}
            className="sl-piece"
            src={img(p.key)}
            alt=""
            loading="lazy"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: `${p.w}%`,
              transform: `translate(-50%, -50%) rotate(${on ? p.tilt : 0}deg) scale(${on ? 1 : 0.25})`,
              transitionDelay: on ? `${0.25 + n * 0.12}s` : `${(PIECES.length - n) * 0.05}s`,
            }}
          />
        );
      })}

      <span className="hand sl-note sl-note-a">the look</span>
      <span className="hand sl-note sl-note-b">…and where it all started ↑</span>
      <span className="sl-badge">
        <b>FOR</b>
        <i>ya</i> canvas
      </span>
    </div>
  );
}
