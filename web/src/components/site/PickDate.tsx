'use client';

import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { useChosenDate } from './ChosenDate';
import { calm } from './motion';

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const WEEKDAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const written = (d: Date) => `${WEEKDAYS[d.getDay()]} ${d.getDate() === 1 ? '1er' : d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
const PETALS = 18;

/** Des petites croix s'envolent du jour coché. */
function burst(section: HTMLElement, day: HTMLElement) {
  const a = section.getBoundingClientRect(), r = day.getBoundingClientRect();
  const x = r.left - a.left + r.width / 2 - 13, y = r.top - a.top + r.height / 2 - 13;
  for (let i = 0; i < PETALS; i++) {
    const petal = document.createElement('div');
    petal.className = 'cx';
    petal.innerHTML = '<svg width="26" height="26"><use href="#i-x"/></svg>';
    if (i % 3 === 0) petal.style.color = 'var(--sable)';
    section.append(petal);
    const angle = (i / PETALS) * 2 * Math.PI, far = 110 + ((i * 53) % 130);
    gsap.fromTo(petal, { x, y, scale: 0.2, rotation: 0 }, { x: x + Math.cos(angle) * far, y: y + Math.sin(angle) * far + 90, scale: 0.5 + (i % 4) * 0.2, rotation: (i % 2 ? 1 : -1) * 220, duration: 1.1 + (i % 5) * 0.12, delay: 0.4, ease: 'power3.out' });
    gsap.to(petal, { opacity: 0, duration: 0.4, delay: 1.2 + (i % 5) * 0.1, onComplete: () => petal.remove() });
  }
}

/** Le calendrier où l'on coche son grand jour. */
export function PickDate() {
  const root = useRef<HTMLElement>(null);
  const { date, choose } = useChosenDate();
  // Le jour d'aujourd'hui est celui du visiteur, pas celui où la page a été fabriquée.
  const [today, setToday] = useState<Date>();
  const [ahead, setAhead] = useState(1);
  const [picked, setPicked] = useState<Date>();
  useEffect(() => {
    const now = new Date();
    setToday(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  }, []);

  const month = today && new Date(today.getFullYear(), today.getMonth() + ahead, 1);
  const name = month ? `${MONTHS[month.getMonth()]} ${month.getFullYear()}` : '';
  const days = month ? Array.from({ length: new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate() }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)) : [];
  const left = picked && today ? Math.round((picked.getTime() - today.getTime()) / 864e5) : 0;
  const pick = (day: Date, cell: HTMLElement) => {
    setPicked(day);
    choose(written(day));
    if (!calm()) burst(root.current!, cell);
  };
  return (
    <section className="date" id="date" ref={root}>
      <div className="date-l">
        <h2>Et toi, c’est quel jour ?</h2>
        <p id="dmsg" aria-live="polite">{date ? `${date}. ${left === 1 ? 'C’est demain' : `C’est dans ${left} jours`}. On commence ?` : 'Coche la date. On s’occupe du reste.'}</p>
        {date && <a className="btn" href="/creer">Créer mon invitation</a>}
      </div>
      <div className="month">
        <div className="mh">
          <button type="button" aria-label="Mois précédent" disabled={ahead === 0} onClick={() => setAhead(ahead - 1)}><svg style={{ transform: 'scaleX(-1)' }}><use href="#i-arrow" /></svg></button>
          <b>{name.charAt(0).toUpperCase() + name.slice(1)}</b>
          <button type="button" aria-label="Mois suivant" onClick={() => setAhead(ahead + 1)}><svg><use href="#i-arrow" /></svg></button>
        </div>
        <div className="mw" aria-hidden="true"><span>Lun</span><span>Mar</span><span>Mer</span><span>Jeu</span><span>Ven</span><span>Sam</span><span>Dim</span></div>
        <div className="md">
          {days.map((day, i) => {
            const on = picked?.getTime() === day.getTime();
            return (
              <button key={day.getTime()} type="button" style={i ? undefined : { gridColumn: ((day.getDay() + 6) % 7) + 1 }} disabled={day <= today!} aria-pressed={on} aria-label={written(day)} onClick={(e) => pick(day, e.currentTarget)}>
                {i + 1}
                {on && <svg viewBox="0 0 100 100"><path pathLength="1" d="M18 18L82 82" /><path pathLength="1" d="M82 18L18 82" /></svg>}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
