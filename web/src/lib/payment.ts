import type { components } from '@/types/api-schema';

type Page = components['schemas']['PaymentPageResponse'];

const NAMES = { VIDEO: 'Vidéo d’annonce', POSTER: 'Affiche', GUEST_PDF: 'PDF pour les invités' } as const;

/** Ce que la formule comprend, dit comme dans l'application. */
export function included({ deliverables, memories }: Pick<Page, 'deliverables' | 'memories'>) {
  if (deliverables.includes('SITE')) return `Site, vidéo, affiche et PDF${memories ? ', avec les souvenirs' : ''}`;
  return (['VIDEO', 'POSTER', 'GUEST_PDF'] as const).filter((d) => deliverables.includes(d)).map((d) => NAMES[d]).join(' + ');
}

export const fcfa = (amount: number) => `${new Intl.NumberFormat('fr-FR').format(amount).replace(/\s/g, ' ')} FCFA`;
