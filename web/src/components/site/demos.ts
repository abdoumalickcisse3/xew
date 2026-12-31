import type { Kind } from './Invitation';

/** Une phrase en wolof, puis en français. */
export type Line = readonly [wolof: string, french: string];
export type Step =
  | { who: 'me' | 'xew'; line: Line }
  | { fact: 'cal' | 'pin'; text: string }
  | { styles: string[] }
  | { card: Kind; photo: string; date?: string };
/** `before` : le silence avant, `done` : les étapes du bas déjà faites après. */
export type Beat = { before: number; step: Step; done: number };

const DEMOS = {
  mariage: { name: 'Mariage', me: ['Dama bëgga yëgle sama séy.', 'Je veux annoncer mon mariage.'], when: ['Samdi 10 avril.', 'Samedi 10 avril.'], date: 'Samedi 10 avril 2027', where: ['Ouakam, Ndakaaru.', 'À Ouakam, Dakar.'], place: 'Ouakam, Dakar', styles: ['musulman', 'bazin', 'henne'], card: 'musulman' },
  bapteme: { name: 'Baptême', me: ['Dama bëgga yëgle ngente sama doom.', 'Je veux annoncer le baptême de mon enfant.'], when: ['Alxames, 9 waxtu.', 'Jeudi, 9 heures.'], date: 'Jeudi 22 avril 2027, 9 h', where: ['Sama kër, Pikine.', 'Chez moi, à Pikine.'], place: 'Pikine', styles: ['bapteme', 'layette', 'porte'], card: 'bapteme' },
  anniv: { name: 'Anniversaire', me: ['Sama anniversaire la !', 'C’est mon anniversaire !'], when: ['Samdi ci guddi.', 'Samedi soir.'], date: 'Samedi 24 avril 2027, 21 h', where: ['Almadies, ci terrasse bi.', 'Aux Almadies, sur la terrasse.'], place: 'Les Almadies, Dakar', styles: ['anniv', 'gateau', 'terrasse'], card: 'anniv' },
} as const satisfies Record<string, { name: string; me: Line; when: Line; date: string; where: Line; place: string; styles: readonly string[]; card: Kind }>;

export type DemoKey = keyof typeof DEMOS;
export const demoNames = Object.entries(DEMOS).map(([key, { name }]) => ({ key: key as DemoKey, name }));

/** Le message vocal, puis la réponse de l'équipe Xew. La date que la personne a cochée remplace celle de l'exemple. */
export function conversation(key: DemoKey, chosen?: string): Beat[] {
  const d = DEMOS[key], when: Line = chosen ? ['Bés bi ma tànn.', 'Le jour que j’ai coché.'] : d.when;
  return [
    { before: 1000, step: { who: 'me', line: [`${d.me[0]} ${when[0]} ${d.where[0]}`, `${d.me[1]} ${when[1]} ${d.where[1]}`] }, done: 1 },
    { before: 2600, step: { who: 'xew', line: ['Jërëjëf !', 'Merci ! Ta fiche est prête, relis-la.'] }, done: 1 },
    { before: 1100, step: { fact: 'cal', text: chosen ?? d.date }, done: 2 },
    { before: 900, step: { fact: 'pin', text: d.place }, done: 3 },
    { before: 850, step: { who: 'xew', line: ['Tànnal benn.', 'Choisis ton modèle.'] }, done: 3 },
    { before: 700, step: { styles: [...d.styles] }, done: 3 },
    { before: 2300, step: { who: 'xew', line: ['Pare na !', 'Ton invitation est prête !'] }, done: 5 },
    { before: 900, step: { card: d.card, photo: d.styles[0], date: chosen }, done: 5 },
  ];
}
