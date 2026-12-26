'use client';

import type { ReactNode } from 'react';

const PATHS = {
  back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', check: 'M5 12.5l4.5 4.5L19 7', plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18',
  mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4', ear: 'M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11', stop: 'M7 7h10v10H7z',
  cam: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', edit: 'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3', send: 'M4 12l16-8-6 16-2.5-6.5z', copy: 'M9 9h10v11H9zM5 15V4h10', down: 'M12 4v11M7 11l5 5 5-5M5 20h14',
};
export type IconName = keyof typeof PATHS;
export const I = ({ n }: { n: IconName }) => <svg className="i" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[n]} /></svg>;
export const Brand = () => <b className="logo">xew</b>;

type RowProps = { on?: boolean; title: string; sub?: string; onClick: () => void; right?: ReactNode; /** Plusieurs réponses possibles. */ box?: boolean };
/** Une réponse à toucher. */
export const Row = ({ on, title, sub, onClick, right, box }: RowProps) => (
  <button type="button" className={`row${on ? ' on' : ''}`} aria-pressed={!!on} onClick={onClick}>
    <span className={`dot${box ? ' box' : ''}`}>{on && <I n="check" />}</span>
    <span className="grow"><strong>{title}</strong>{sub && <small>{sub}</small>}</span>
    {right}
  </button>
);

export const Phone = ({ id, value, onChange }: { id: string; value: string; onChange: (typed: string) => void }) => (
  <label>Numéro WhatsApp<span className="tel">{!value.startsWith('+') && <b>+221</b>}<input id={id} type="tel" inputMode="tel" autoComplete="tel-national" value={value} placeholder="77 555 01 23" onChange={(e) => onChange(e.target.value)} /></span></label>
);

/** Ouvre WhatsApp avec un message déjà écrit. Sans numéro, la personne choisit à qui l'envoyer. */
export const whatsApp = (text: string, phone = '') => `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
