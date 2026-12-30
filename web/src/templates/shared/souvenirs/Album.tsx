'use client';

import { type ReactNode, useMemo, useRef, useState } from 'react';
import type { AlbumPhoto } from '@/lib/api';
import { Arrow } from '../Guide';
import { Book } from './Book';
import { Folding, Frames, Line, Scroll } from './strips';
import { Keepsake, Lanterns, Letters, Lockets, Shutters } from './stages';
import { type AlbumKind, CHAPTERS, inOrder, type Step, stepsOf } from './steps';
import './souvenirs.css';
import './album.css';

export type PieceProps = { steps: Step[]; at: number; go: (to: number) => void; enlarge: (p: AlbumPhoto) => void; names: string[]; date: string };

/** Ce qu'il faut faire pour commencer, selon l'objet. */
const PIECES: Record<AlbumKind, { Piece: (p: PieceProps) => ReactNode; hint: string; start: -1 | 0 }> = {
  frames: { Piece: Frames, hint: 'Glissez le doigt le long du mur', start: 0 },
  book: { Piece: Book, hint: 'Touchez l’album pour l’ouvrir', start: -1 },
  letters: { Piece: Letters, hint: 'Touchez l’enveloppe pour sortir les photos', start: -1 },
  folding: { Piece: Folding, hint: 'Touchez le nœud pour déplier l’album', start: -1 },
  line: { Piece: Line, hint: 'Glissez le doigt le long de la corde', start: 0 },
  lockets: { Piece: Lockets, hint: 'Touchez le médaillon pour l’ouvrir', start: -1 },
  lanterns: { Piece: Lanterns, hint: 'Touchez la lanterne pour l’allumer', start: -1 },
  shutters: { Piece: Shutters, hint: 'Touchez les volets pour les ouvrir', start: -1 },
  layette: { Piece: Keepsake, hint: 'Touchez la couverture pour voir les photos', start: -1 },
  hands: { Piece: Keepsake, hint: 'Touchez les mains pour voir les photos', start: -1 },
  lace: { Piece: Keepsake, hint: 'Touchez l’enveloppe pour sortir les photos', start: -1 },
  bow: { Piece: Keepsake, hint: 'Touchez le nœud pour voir les photos', start: -1 },
  clouds: { Piece: Keepsake, hint: 'Touchez les nuages pour voir les photos', start: -1 },
  garland: { Piece: Keepsake, hint: 'Touchez les fleurs pour voir les photos', start: -1 },
  thread: { Piece: Keepsake, hint: 'Touchez la broderie pour voir les photos', start: -1 },
  candles: { Piece: Keepsake, hint: 'Touchez les bougies pour voir les photos', start: -1 },
  shirt: { Piece: Keepsake, hint: 'Touchez le maillot pour voir les photos', start: -1 },
  tulle: { Piece: Keepsake, hint: 'Touchez les voiles pour voir les photos', start: -1 },
  newspaper: { Piece: Keepsake, hint: 'Touchez le journal pour voir les photos', start: -1 },
  prints: { Piece: Keepsake, hint: 'Touchez les photos pour les étaler', start: -1 },
  scroll: { Piece: Scroll, hint: 'Glissez le doigt pour dérouler le manuscrit', start: 0 },
};

/** L'album souvenir. L'objet change avec le modèle ; les chapitres, les flèches et les photos en grand sont les mêmes partout. */
export function Album({ kind, photos, names, date }: { kind: AlbumKind; photos: AlbumPhoto[]; names: string[]; date: string }) {
  const { Piece, hint, start } = PIECES[kind];
  const sorted = useMemo(() => inOrder(photos), [photos]);
  const steps = useMemo(() => stepsOf(kind, sorted), [kind, sorted]);
  const [at, setAt] = useState<number>(start);
  const [touched, setTouched] = useState(false);
  const [all, setAll] = useState(false);
  const [big, setBig] = useState<number>();
  const dialog = useRef<HTMLDialogElement>(null);

  const go = (to: number) => { setTouched(true); setAt(Math.max(start, Math.min(steps.length - 1, to))); };
  const enlarge = (p: AlbumPhoto) => { setBig(sorted.indexOf(p)); dialog.current?.showModal(); };
  const turn = (by: number) => setBig((i) => ((i ?? 0) + by + sorted.length) % sorted.length);
  const chapter = at < 0 ? undefined : steps[at]?.chapter;

  return (
    <div className="sv-album">
      <div className="sv-tabs" role="group" aria-label="Chapitres">
        {CHAPTERS.filter((c) => sorted.some((p) => p.moment === c.id)).map((c) => (
          <button key={c.id} type="button" aria-pressed={chapter === c.id} onClick={() => go(steps.findIndex((s) => s.chapter === c.id))}>{c.name}</button>
        ))}
      </div>
      <div
        className="sv-piece" role="group" aria-label="Album photo, flèches du clavier pour avancer" tabIndex={0}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          go(at + (e.key === 'ArrowRight' ? 1 : -1));
        }}
      >
        <Piece steps={steps} at={at} go={go} enlarge={enlarge} names={names} date={date} />
      </div>
      {at >= 0 && (
        <div className="sv-turn">
          <button type="button" aria-label="Précédent" disabled={at <= start} onClick={() => go(at - 1)}>‹</button>
          <span aria-live="polite">{at + 1} / {steps.length}</span>
          <button type="button" aria-label="Suivant" disabled={at >= steps.length - 1} onClick={() => go(at + 1)}>›</button>
        </div>
      )}
      {(at < 0 || !touched) && <div className="sv-hint">{at < 0 && <Arrow />}<p>{hint}</p></div>}
      {sorted.length > 1 && <button type="button" className="line sv-all" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Cacher les photos' : `Voir les ${sorted.length} photos d’un coup`}</button>}
      {all && (
        <div className="sv-mosaic">
          {sorted.map((p, i) => <button key={p.id} type="button" aria-label={`Agrandir la photo ${i + 1}`} onClick={() => enlarge(p)}><img src={p.small} alt="" loading="lazy" /></button>)}
        </div>
      )}
      <dialog
        className="lb" ref={dialog} aria-label="Photo en grand"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onKeyDown={(e) => { if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); }}
      >
        <button type="button" aria-label="Fermer" onClick={() => dialog.current?.close()}>×</button>
        {big !== undefined && sorted[big] && <img src={sorted[big].src} alt={`Photo ${big + 1} sur ${sorted.length}`} />}
        {sorted.length > 1 && (
          <div className="sv-turn">
            <button type="button" aria-label="Photo précédente" onClick={() => turn(-1)}>‹</button>
            <button type="button" aria-label="Photo suivante" onClick={() => turn(1)}>›</button>
          </div>
        )}
      </dialog>
    </div>
  );
}
