import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSyncExternalStore } from 'react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  // La barre d'adresse du téléphone apparaît et disparaît : ce n'est pas un changement de taille.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** La personne a demandé à son appareil de limiter les animations. */
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const NARROW = '(max-width: 760px)';
export const isNarrow = () => matchMedia(NARROW).matches;
const watch = (changed: () => void) => {
  const m = matchMedia(NARROW);
  m.addEventListener('change', changed);
  return () => m.removeEventListener('change', changed);
};
/** Vrai sur un téléphone. Le serveur, qui ne sait pas, répond non. */
export const useNarrow = () => useSyncExternalStore(watch, isNarrow, () => false);
export { ScrollTrigger };
