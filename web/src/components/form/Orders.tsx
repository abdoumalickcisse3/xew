'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { leave, notFound, received, removeNote } from '@/app/(form)/commandes/actions';
import type { Order, VoiceNote } from '@/lib/customer';
import { type File, firstName, modelOf, money, packName } from './sheet';
import { Brand, whatsApp } from './ui';

const when = (iso: string) => new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Dakar' }).format(new Date(iso));
const namesOf = (o: Order) => o.names.map(firstName).join(' & ') || 'Sans prénoms';
const formula = (o: Order) => (o.deliverables.includes('SITE') ? packName({ pack: o.memories ? 'SOUVENIRS' : 'SITE', files: [] }) : packName({ pack: 'FILES', files: o.deliverables as File[] }));

/** Ce que l'équipe Xew doit faire, le plus urgent en haut. */
export function Orders({ orders, notes }: { orders: Order[]; notes: VoiceNote[] }) {
  const router = useRouter();
  const [said, setSaid] = useState<{ id: string; text: string; link?: string }>();
  const [busy, run] = useTransition();
  const todo = notes.length + orders.filter((o) => o.state === 'TO_CHECK').length;

  // Une nouvelle commande apparaît sans recharger la page.
  useEffect(() => {
    const timer = setInterval(() => { if (!document.hidden) router.refresh(); }, 30_000);
    return () => clearInterval(timer);
  }, [router]);

  const answer = (o: Order, ask: () => Promise<{ order?: Order; error?: string }>, done: string, message: string) => run(async () => {
    const { order, error } = await ask();
    if (error) setSaid({ id: o.eventId, text: error });
    else setSaid({ id: o.eventId, text: order?.told ? `${done} Le client a reçu un message WhatsApp.` : `${done} Le message WhatsApp n’est pas parti : écris-lui toi-même.`, link: order?.told || !o.phone ? undefined : whatsApp(`${message} ${location.origin}/creer?fete=${o.eventId}`, o.phone) });
    router.refresh();
  });
  const confirm = (o: Order) => answer(o, () => received(o.eventId, o.sentXof!), 'C’est noté, payé.', 'Salam, ton paiement est bien reçu. Ajoute tes photos et la position du lieu ici :');

  return (
    <main className="team">
      <header><Brand /><span>Commandes</span><form action={leave}><button className="quiet">Fermer</button></form></header>
      <h1>{todo ? `${todo} à traiter` : 'Tout est à jour'}</h1>
      <div className="orders">
        {notes.map((n) => (
          <article key={n.id} className="hot">
            <div><small>Message vocal, {when(n.createdAt)}</small><strong>{n.phone}</strong><span>À écouter, puis remplir la fiche à sa place</span></div>
            <audio src={`/commandes/voix/${n.id}`} controls preload="none" />
            <div className="acts"><Link className="cta" href={`/commandes/fiche/${n.id}`}>Remplir sa fiche</Link>
              <button type="button" className="ghost" disabled={busy} onClick={() => { if (said?.id === n.id) run(async () => { await removeNote(n.id); router.refresh(); }); else setSaid({ id: n.id, text: 'Touche encore « Effacer » pour l’enlever pour toujours.' }); }}>Effacer</button>
              {said?.id === n.id && <p className="err" role="status">{said.text}</p>}</div>
          </article>
        ))}
        {orders.map((o) => {
          const changed = o.state === 'TO_CHECK' && o.acceptedXof !== o.sentXof;
          return (
            <article key={o.eventId} className={o.state === 'TO_CHECK' ? 'hot' : ''}>
              <div><small>{o.reference}, {when(o.at)}</small><strong>{namesOf(o)}</strong><span>{formula(o)}, {modelOf(o.style).name}</span>
                {o.phone && <a href={whatsApp('', o.phone)} target="_blank" rel="noopener">{o.phone}</a>}</div>
              <b>{money(o.paidXof ?? o.sentXof ?? o.acceptedXof ?? 0)}</b>
              {o.state === 'TO_CHECK' && (
                <div className="acts">
                  {changed ? <p>Le client a dit avoir envoyé {money(o.sentXof!)}, puis il a changé sa formule. Écris-lui avant de confirmer.</p> : <p>Regarde dans ton Wave si tu as bien reçu {money(o.sentXof!)}.</p>}
                  {!changed && <button type="button" className="cta" disabled={busy} onClick={() => confirm(o)}>J’ai reçu l’argent</button>}
                  <button type="button" className="ghost" disabled={busy} onClick={() => answer(o, () => notFound(o.eventId), 'C’est noté, rien n’est fabriqué.', 'Salam, je ne trouve pas encore ton paiement. Vérifie dans Wave, puis redis-le ici :')}>Je n’ai rien reçu</button>
                </div>
              )}
              {o.state === 'NOT_FOUND' && <div className="acts"><p className="state">Argent pas trouvé. Le client peut le renvoyer ou le redire.</p>{o.acceptedXof === o.sentXof && <button type="button" className="ghost" disabled={busy} onClick={() => confirm(o)}>Finalement, je l’ai reçu</button>}</div>}
              {o.state === 'PAID' && <p className="state">{o.deliverables.includes('SITE') ? 'Payé, le client ajoute ses photos' : 'Payé, ses fichiers sont prêts'}</p>}
              {o.state === 'ONLINE' && <p className="state"><a href={`/i/${o.slug}`} target="_blank" rel="noopener">En ligne</a>, {o.replies} {o.replies > 1 ? 'réponses' : 'réponse'}</p>}
              {said?.id === o.eventId && <p className="note" role="status">{said.text} {said.link && <a href={said.link} target="_blank" rel="noopener">Ouvrir WhatsApp</a>}</p>}
            </article>
          );
        })}
      </div>
      {!orders.length && !notes.length && <p className="fine">Les commandes et les messages vocaux arrivent ici.</p>}
    </main>
  );
}
