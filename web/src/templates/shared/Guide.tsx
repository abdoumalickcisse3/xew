import './guide.css';

/** Un doigt posé sur l'objet, qui montre le geste : toucher, ou glisser. Il s'efface dès que l'invité s'en sert. */
export const Finger = ({ gesture = 'tap' }: { gesture?: 'tap' | 'swipe' }) => (
  <span className={`guide-finger ${gesture}`} aria-hidden="true">
    <svg viewBox="0 0 48 56"><path d="M17 30V9a5 5 0 0 1 10 0v15l11 2.6a7 7 0 0 1 5.3 8L41.6 45A10 10 0 0 1 31.8 53H24a12 12 0 0 1-9.6-4.8L5.2 36a4.6 4.6 0 0 1 6.6-6.3z" /></svg>
  </span>
);

/** Une flèche dessinée à la main, de la consigne vers l'objet au-dessus. */
export const Arrow = () => (
  <svg className="guide-arrow" viewBox="0 0 64 60" aria-hidden="true">
    <path pathLength="1" d="M20 57C48 52 54 30 34 7" />
    <path pathLength="1" d="M31 22 33 6l16 5" />
  </svg>
);
