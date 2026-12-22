import 'server-only';

export type Moment = { nom: string; principal: boolean; date: string | null; heure: string | null; lieu: string | null; repere: string | null };

/** Ce que les invités ont le droit de voir. Doit rester identique à PageInvites.Vue dans l'API. */
export type Fete = {
  slug: string;
  type: 'MARIAGE' | 'BAPTEME' | 'ANNIVERSAIRE' | 'AUTRE';
  religion: 'MUSULMAN' | 'CHRETIEN' | 'AUTRE' | null;
  noms: string[];
  moments: Moment[];
  position: { lat: number; lon: number } | null;
  photos: string[];
};

const adresse = (slug: string, suite = '') =>
  `${process.env.XEW_API_URL ?? 'http://localhost:8080'}/api/public/evenements/${encodeURIComponent(slug)}${suite}`;

export async function lireFete(slug: string): Promise<Fete | null> {
  const r = await fetch(adresse(slug), { cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`API : ${r.status}`);
  return r.json();
}

export async function envoyerReponse(slug: string, reponse: { nom: string; present: boolean; personnes: number; message: string }) {
  const r = await fetch(adresse(slug, '/reponses'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(reponse),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`API : ${r.status}`);
}
