'use client';

import { useRef, useState } from 'react';
import type { PublicEvent } from '@/lib/api';

const FIRST = 9;
const GROUPS = [['BEFORE', 'Avant'], ['DURING', 'Pendant'], ['AFTER', 'Après']] as const;

/** L'album souvenir : de petites images dans la page, la grande seulement quand on la touche. */
export function Album({ memories, title }: { memories: PublicEvent['memories']; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [whole, setWhole] = useState<string[]>([]);
  const [open, setOpen] = useState<number>();
  const enlarge = (id: string) => { setOpen(memories.findIndex((m) => m.id === id)); dialog.current?.showModal(); };
  const turn = (step: number) => setOpen((i) => ((i ?? 0) + step + memories.length) % memories.length);

  return (
    <>
      {GROUPS.map(([moment, name]) => {
        const all = memories.filter((m) => m.moment === moment);
        if (!all.length) return null;
        const shown = whole.includes(moment) ? all : all.slice(0, FIRST);
        return (
          <div className="album" key={moment}>
            <h3 className="caps gold">{name}</h3>
            <div className="mosaic">
              {shown.map((m, i) => (
                <button key={m.id} type="button" aria-label={`Agrandir la photo ${i + 1}, ${name.toLowerCase()}`} onClick={() => enlarge(m.id)}>
                  <img src={`/photos/${m.id}?petite`} alt={`${title}, ${name.toLowerCase()} la fête, photo ${i + 1}`} loading="lazy" />
                </button>
              ))}
            </div>
            {shown.length < all.length && <button type="button" className="ghost" onClick={() => setWhole([...whole, moment])}>Voir les {all.length} photos</button>}
          </div>
        );
      })}
      <dialog
        className="lb" ref={dialog} aria-label="Photo en grand"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onKeyDown={(e) => { if (e.key === 'ArrowLeft') turn(-1); else if (e.key === 'ArrowRight') turn(1); }}
      >
        <button type="button" aria-label="Fermer" onClick={() => dialog.current?.close()}>×</button>
        {open !== undefined && <img src={`/photos/${memories[open]!.id}`} alt={`${title}, photo ${open + 1}`} />}
        {memories.length > 1 && (
          <div className="turn">
            <button type="button" aria-label="Photo précédente" onClick={() => turn(-1)}>‹</button>
            <button type="button" aria-label="Photo suivante" onClick={() => turn(1)}>›</button>
          </div>
        )}
      </dialog>
    </>
  );
}
