import type { AlbumPhoto } from '@/lib/api';

/** Une façon de montrer l'album. Chaque modèle a la sienne. */
export type AlbumKind = 'frames' | 'book' | 'letters' | 'folding' | 'line' | 'lockets' | 'lanterns' | 'shutters' | 'scroll' | 'layette' | 'hands' | 'lace' | 'bow' | 'clouds' | 'garland' | 'thread' | 'candles' | 'shirt' | 'tulle' | 'newspaper' | 'prints';
export type Chapter = AlbumPhoto['moment'];
export const CHAPTERS: readonly { id: Chapter; name: string; text: string }[] = [
  { id: 'BEFORE', name: 'Avant', text: 'Les préparatifs, les rires et l’attente' },
  { id: 'DURING', name: 'Pendant', text: 'Le jour où tout le monde était là' },
  { id: 'AFTER', name: 'Après', text: 'Ce qui reste quand la musique s’arrête' },
];

/** Ce qu'on voit d'un coup : une photo, une page de livre, un titre de chapitre. */
export type Step = { chapter: Chapter; photos: AlbumPhoto[]; page?: 'title' | 'arch' | 'one' | 'two' | 'end' };

/** Avant, pendant, après : les photos arrivent dans l'ordre où elles ont été ajoutées. */
export const inOrder = (photos: AlbumPhoto[]) => CHAPTERS.flatMap((c) => photos.filter((p) => p.moment === c.id));

export function stepsOf(kind: AlbumKind, photos: AlbumPhoto[]): Step[] {
  if (kind !== 'book') return photos.map((p) => ({ chapter: p.moment, photos: [p] }));
  const pages: Step[] = CHAPTERS.flatMap(({ id }) => {
    const all = photos.filter((p) => p.moment === id);
    if (!all.length) return [];
    const chapter: Step[] = [{ chapter: id, photos: [], page: 'title' }];
    // Le livre alterne : une arche, deux petites photos, une grande.
    for (let i = 0; i < all.length;) {
      const page = (['arch', 'two', 'one'] as const)[(chapter.length - 1) % 3]!;
      const now = all.slice(i, i + (page === 'two' ? 2 : 1));
      chapter.push({ chapter: id, photos: now, page: now.length === 1 && page === 'two' ? 'one' : page });
      i += now.length;
    }
    return chapter;
  });
  return [...pages, { chapter: pages.at(-1)!.chapter, photos: [], page: 'end' }];
}

export const caption = (p: AlbumPhoto) => (p.guestName ? `Photo de ${p.guestName}` : { BEFORE: 'Avant la fête', DURING: 'Le jour de la fête', AFTER: 'Après la fête' }[p.moment]);
