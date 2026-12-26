'use client';

import { type CSSProperties, useEffect, useState } from 'react';
import { Finger } from '../Guide';
import type { PieceProps } from './Album';
import { caption } from './steps';

/** Une photo à la fois : l'objet se referme, la photo change derrière, l'objet se rouvre quand elle est chargée. */
function useChange(at: number, steps: PieceProps['steps'], closing: number) {
  const [shown, setShown] = useState(at);
  useEffect(() => {
    if (at === shown) return;
    let here = true;
    const wait = new Promise((done) => setTimeout(done, shown < 0 ? 0 : closing));
    const next = new Image();
    next.src = steps[at]?.photos[0]!.src ?? '';
    // Un réseau trop lent ou une photo perdue ne doit pas laisser l'objet fermé.
    const ready = at < 0 ? wait : Promise.race([next.decode().catch(() => {}), new Promise((done) => setTimeout(done, 6000))]);
    void Promise.all([wait, ready]).then(() => { if (here) setShown(at); });
    return () => { here = false; };
  }, [at, shown, steps, closing]);
  useEffect(() => {
    const after = steps[shown + 1]?.photos[0];
    if (after) new Image().src = after.src;
  }, [shown, steps]);
  return { photo: steps[shown]?.photos[0], open: shown >= 0 && shown === at };
}

type StageProps = PieceProps & { photo: ReturnType<typeof useChange>['photo']; open: boolean };
const label = (at: number, first: string) => (at < 0 ? first : 'Photo suivante');
/** Après la dernière photo, l'objet se referme et tout recommence. */
const next = ({ at, steps, go }: PieceProps) => go(at + 1 < steps.length ? at + 1 : -1);
const Look = ({ photo, open, enlarge }: Pick<StageProps, 'photo' | 'open' | 'enlarge'>) => (
  <button type="button" className="line sv-look" disabled={!open} onClick={() => photo && enlarge(photo)}>Voir en grand</button>
);

/** « Enveloppe de lumière » : l'enveloppe gaufrée s'ouvre et les photos en sortent l'une après l'autre. */
export function Letters({ steps, at, go, enlarge, names }: PieceProps) {
  const near = steps.slice(Math.max(0, at - 3), at + 2);
  return (
    <div className={at < 0 ? 'sv-letters' : 'sv-letters open'}>
      <span className="glow" />
      {near.map(({ photos: [p] }) => {
        const i = steps.findIndex((s) => s.photos[0] === p);
        const place = i > at ? 'inside' : i === at ? 'front' : 'pile';
        return (
          <button key={p!.id} type="button" className={`tirage ${place}`} tabIndex={i === at ? 0 : -1} aria-hidden={i !== at} style={{ '--lean': `${[-5, 4, -3, 6][i % 4]}deg`, zIndex: i === at ? 5 : i > at ? 1 : 2 } as CSSProperties} onClick={() => i === at && enlarge(p!)} aria-label="Voir la photo en grand">
            <img src={p!.src} alt={caption(p!)} draggable={false} /><span>{caption(p!)}</span>
          </button>
        );
      })}
      <button type="button" className="envelope" aria-label={label(at, 'Ouvrir l’enveloppe')} onClick={() => next({ steps, at, go, enlarge, names, date: '' })}>
        <img className="body" src="/templates/enveloppe-de-lumiere/corps.webp" alt="" />
        <span className="tongue"><img src="/templates/enveloppe-de-lumiere/rabat.webp" alt="" /></span>
        <span className="wax"><img src="/templates/enveloppe-de-lumiere/sceau.webp" alt="" /><span className="script">{names.map((n) => n[0]).join('')}</span></span>
      </button>
      {at < 0 && <Finger />}
    </div>
  );
}

/** « Le coffret » : un médaillon d'or au bout de son collier, avec une photo à l'intérieur. */
export function Lockets(props: PieceProps) {
  const { photo, open } = useChange(props.at, props.steps, 700);
  const IMG = '/templates/coffret-nacre';
  return (
    <div className={open ? 'sv-lockets open' : 'sv-lockets'}>
      <div className="jewel">
        <img className="case" src={`${IMG}/medaillon.webp`} alt="" />
        <span className="inside">{photo && <img src={photo.src} alt={caption(photo)} />}</span>
        <button type="button" className="lid" aria-label={label(props.at, 'Ouvrir le médaillon')} onClick={() => next(props)}><img src={`${IMG}/couvercle.webp`} alt="" /><i /></button>
        {open && <button type="button" className="touch" aria-label="Photo suivante" onClick={() => next(props)} />}
        {props.at < 0 && <Finger />}
      </div>
      <p className="under">{open && photo ? caption(photo) : ' '}</p>
      {props.at >= 0 && <Look photo={photo} open={open} enlarge={props.enlarge} />}
    </div>
  );
}

/** « La nuit des lanternes » : la lanterne s'allume et la photo apparaît dans sa lumière. */
export function Lanterns(props: PieceProps) {
  const { photo, open } = useChange(props.at, props.steps, 600);
  const IMG = '/templates/nuit-des-lanternes';
  return (
    <div className={open ? 'sv-lanterns open' : 'sv-lanterns'}>
      <button type="button" className="row" aria-label={label(props.at, 'Allumer la lanterne')} onClick={() => next(props)}>
        <span className="rope" />
        {[-1, 0, 1].map((k) => (
          <span key={k} className={k ? 'lamp side' : 'lamp'}><img src={`${IMG}/lanterne-off.webp`} alt="" />{(!k || (k < 0 && props.at > 0)) && <img className="lit" src={`${IMG}/lanterne-on.webp`} alt="" />}</span>
        ))}
        {props.at < 0 && <Finger />}
      </button>
      <span className="halo" />
      <button type="button" className="glow" disabled={!open} aria-label="Voir la photo en grand" onClick={() => photo && props.enlarge(photo)}>{photo && <img src={photo.src} alt={caption(photo)} />}</button>
      <p className="under">{open && photo ? caption(photo) : ' '}</p>
    </div>
  );
}

/** « Le moucharabieh » : une fenêtre de cèdre. Ses volets s'ouvrent sur chaque photo. */
export function Shutters(props: PieceProps) {
  const { photo, open } = useChange(props.at, props.steps, 900);
  const IMG = '/templates/moucharabieh';
  return (
    <div className={open ? 'sv-shutters open' : 'sv-shutters'}>
      <div className="opening">
        <span className="scenery">{photo && <img src={photo.src} alt={caption(photo)} />}</span>
        <img className="arcade" src={`${IMG}/fenetre.webp`} alt="" />
        <button type="button" className="panels" aria-label={label(props.at, 'Ouvrir les volets')} onClick={() => next(props)}>
          <span><img src={`${IMG}/volet.webp`} alt="" /></span><span className="right"><img src={`${IMG}/volet.webp`} alt="" /></span>
          {props.at < 0 && <Finger />}
        </button>
      </div>
      <p className="under">{open && photo ? caption(photo) : ' '}</p>
      {props.at >= 0 && <Look photo={photo} open={open} enlarge={props.enlarge} />}
    </div>
  );
}

/** Les baptêmes : la scène du modèle dans une arche. Elle s'ouvre, et chaque photo en sort. */
export function Keepsake(props: PieceProps) {
  const { photo, open } = useChange(props.at, props.steps, 700);
  return (
    <div className={props.at < 0 ? 'sv-keepsake' : open ? 'sv-keepsake begun open' : 'sv-keepsake begun'}>
      <button type="button" className="arch" aria-label={label(props.at, 'Ouvrir l’album')} onClick={() => next(props)}>
        <span className="closed" /><span className="opened" />
        {props.at < 0 && <Finger />}
      </button>
      <button type="button" className="out" disabled={!open} aria-label="Photo suivante" onClick={() => next(props)}>{photo && <img src={photo.src} alt={caption(photo)} />}</button>
      <p className="under">{open && photo ? caption(photo) : ' '}</p>
      {props.at >= 0 && <Look photo={photo} open={open} enlarge={props.enlarge} />}
    </div>
  );
}
