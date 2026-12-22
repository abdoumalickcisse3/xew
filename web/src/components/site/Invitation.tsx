import type { ReactNode } from 'react';

export type Kind = 'musulman' | 'eglise' | 'bapteme' | 'anniv' | 'diplome';

const CARDS: Record<Kind, (date?: string) => ReactNode> = {
  musulman: (date = 'Samedi 10 avril 2027') => <div className="inv iv-m"><small>Bismillah</small><strong>Awa<br />&amp; Ibrahima</strong><span>{date}</span><em>Takussan, Grande Mosquée</em></div>,
  eglise: (date = 'Samedi 17 avril 2027, 11 h') => <div className="inv iv-c"><strong>Marie<br />et Joseph</strong><span>se disent oui</span><em>{date}</em></div>,
  bapteme: (date = 'Ngente, jeudi 22 avril, 9 h') => <div className="inv iv-b"><span>Elle s’appelle</span><strong>Khadija</strong><em>{date}</em></div>,
  anniv: (date = 'Samedi 24 avril, 21 h. Viens danser.') => <div className="inv iv-a"><strong>Ndèye<br />30 ans</strong><em>{date}</em></div>,
  diplome: (date = 'vendredi 30 avril') => <div className="inv iv-d"><strong>Yaay,<br />je l’ai eu !</strong><em>Cheikh fête son diplôme, {date}</em></div>,
};

/** Une petite invitation d'exemple. Chaque fête a la sienne, avec ses lettres et ses couleurs. */
export const Invitation = ({ kind, date }: { kind: Kind; date?: string }) => CARDS[kind](date);
