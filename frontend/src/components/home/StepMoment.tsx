import { useState } from 'react';
import { Icon } from '../Icon';
import { prefersStill, useInView, useTicker } from '../../lib/useInView';

/**
 * Step 01 — "Add your moment". A moment is typed into the input, then FORya fills in the date,
 * the place and the forecast one line at a time, and the moment joins the list underneath.
 * Three moments play in turn while the card is on screen.
 */
const MOMENTS = [
  { typed: 'Wedding on Saturday', title: 'Wedding, Saturday.', date: 'Sat 14 Jun · 2:00pm', place: 'Babington House, Somerset', weather: '19° · Partly cloudy', icon: 'sun' as const, pill: 'Wedding · Sat' },
  { typed: 'Interview on Monday', title: 'Interview, Monday.', date: 'Mon 16 Jun · 9:30am', place: 'King’s Cross, London', weather: '14° · Light rain', icon: 'cloud' as const, pill: 'Interview · Mon' },
  { typed: 'Lisbon for the weekend', title: 'Lisbon, three nights.', date: 'Fri 20 – Mon 23 Jun', place: 'Alfama, Lisbon', weather: '27° · Sunny', icon: 'sun' as const, pill: 'Lisbon · 3 nights' },
];

const TICK = 70; // ms
const HOLD = 46; // ticks the finished card stays up

export function StepMoment() {
  const [ref, inView] = useInView<HTMLDivElement>();
  const still = prefersStill();
  const [state, setState] = useState({ m: 0, t: still ? 999 : 0, added: still ? [MOMENTS[0].pill, MOMENTS[1].pill] : ([] as string[]) });

  useTicker(inView && !still, TICK, () =>
    setState((s) => {
      const len = MOMENTS[s.m].typed.length;
      if (s.t < len + 30 + HOLD) return { ...s, t: s.t + 1 };
      const added = [MOMENTS[s.m].pill, ...s.added.filter((p) => p !== MOMENTS[s.m].pill)].slice(0, 3);
      return { m: (s.m + 1) % MOMENTS.length, t: 0, added };
    }),
  );

  const mo = MOMENTS[state.m];
  const len = mo.typed.length;
  const typed = mo.typed.slice(0, Math.min(state.t, len));
  const sent = state.t >= len + 4;
  const show = (at: number) => state.t >= len + at; // staged reveals after "sending"
  const leaving = state.t >= len + 30 + HOLD - 6;

  return (
    <div ref={ref} className="step-art sm-art" aria-label={`Example moment: ${mo.title} ${mo.date}, ${mo.place}, ${mo.weather}`}>
      <div className={`sm-input ${sent ? 'is-sent' : ''}`}>
        <Icon name="calendar" size={16} />
        <span className="sm-typed">
          {sent ? <span className="sm-placeholder">What’s your next moment?</span> : typed}
          {!sent && <i className="sm-caret" />}
        </span>
        <span className="sm-go">
          <Icon name="arrowRight" size={14} />
        </span>
      </div>

      <div className={`sm-card ${show(5) ? 'is-in' : ''} ${leaving ? 'is-out' : ''}`} key={state.m}>
        <div className="sm-card-head">
          <span className="sm-title">{mo.title}</span>
          {show(24) && <span className="sm-ready">Look started</span>}
        </div>
        <div className={`sm-row ${show(10) ? 'is-in' : ''}`}>
          <Icon name="calendar" size={14} /> {mo.date}
        </div>
        <div className={`sm-row ${show(15) ? 'is-in' : ''}`}>
          <Icon name="pin" size={14} /> {mo.place}
        </div>
        <div className={`sm-row ${show(20) ? 'is-in' : ''}`}>
          <Icon name={mo.icon} size={14} /> {mo.weather}
        </div>
      </div>

      <div className="sm-pills">
        {state.added.map((p) => (
          <span className="sm-pill" key={p}>
            <Icon name="calendar" size={12} /> {p}
          </span>
        ))}
      </div>
    </div>
  );
}
