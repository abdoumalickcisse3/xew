'use client';

import { useEffect, useState } from 'react';
import { decide, type FromGuest, finish, type Guests, guests, locate, type Ready, removePhoto, reveal } from '@/app/(form)/creer/actions';
import { of } from '@/templates/anniversaire/facts';
import type { Files, Party } from '@/lib/customer';
import { shrink } from '@/lib/shrink';
import { fromParty, heroes, twins, who } from './sheet';
import { I, Row, whatsApp } from './ui';

const MOST = 40;
type PhotosProps = { party: Party; onChange: (party: Party) => void; onExpired: () => void; onDone: () => void; listen: (clip: string) => void };

/** Après le paiement : les photos et la position. Tout peut se faire plus tard. */
export function PhotosAndPlace({ party, onChange, onExpired, onDone, listen }: PhotosProps) {
  const [left, setLeft] = useState(0);
  const [how, setHow] = useState<'' | 'here' | 'link'>('');
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const main = party.details.moments?.find((m) => m.main);
  const placed = Boolean(party.details.location);

  const learn = (answer: { party?: Party; error?: string; expired?: boolean }) => {
    if (answer.expired) return onExpired();
    if (answer.party) onChange(answer.party);
    setError(answer.error ?? '');
  };

  const add = async (files: File[]) => {
    setError('');
    const chosen = files.slice(0, MOST - party.photos.length);
    let now = party;
    setLeft(chosen.length);
    for (const file of chosen) {
      try {
        const body = new FormData();
        body.set('photo', (await shrink(file)).blob, 'photo.jpg');
        const r = await fetch(`/creer/photos/${party.id}`, { method: 'POST', body });
        if (r.status === 401) return onExpired();
        const answer = (await r.json().catch(() => ({}))) as { photos?: string[]; message?: string };
        if (!answer.photos) { setError(answer.message ?? 'L’envoi n’a pas marché. Réessaie dans un instant.'); break; }
        now = { ...now, photos: answer.photos };
        onChange(now);
      } catch {
        setError('Une photo n’a pas pu partir. Vérifie ta connexion, ou essaie avec une autre.');
        break;
      }
      setLeft((n) => n - 1);
    }
    setLeft(0);
  };

  const here = () => {
    setHow('here');
    setError('');
    if (!navigator.geolocation) return setError('Ce téléphone ne donne pas sa position. Colle plutôt un lien.');
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => void locate(party.id, { position: { lat: coords.latitude, lon: coords.longitude } }).then(learn).finally(() => setBusy(false)),
      () => { setBusy(false); setError('Je n’ai pas reçu la position. Autorise-la dans ton navigateur, ou colle un lien.'); },
      { enableHighAccuracy: true, timeout: 20_000 },
    );
  };
  const paste = async () => {
    if (!link.trim()) return setError('Colle le lien du lieu.');
    setBusy(true);
    learn(await locate(party.id, { link: link.trim() }));
    setBusy(false);
  };

  return (
    <>
      <button type="button" className="hear" onClick={() => listen('photos')}><I n="ear" />Écouter en wolof</button>
      <div className="shots">
        {party.photos.map((p, k) => <div key={p}><img src={`/photos/${p}?petite`} alt={`Photo ${k + 1}`} /><button type="button" aria-label={`Enlever la photo ${k + 1}`} onClick={() => void removePhoto(party.id, p).then(learn)}><I n="x" /></button></div>)}
        {party.photos.length < MOST && (
          <label className="shot"><I n="cam" /><span>{left ? `Encore ${left}…` : party.photos.length ? 'Une autre' : 'Choisir une photo'}</span>
            <input id="photo" type="file" accept="image/*" multiple disabled={left > 0} onChange={(e) => { void add([...(e.target.files ?? [])]); e.target.value = ''; }} />
          </label>
        )}
      </div>
      {party.photos.length > 0 && <p className="fine">La première photo est celle de l’affiche.</p>}
      <h2>Où se passe la fête ?</h2>
      <p className="sub">{main?.place}</p>
      <button type="button" className="hear" onClick={() => listen('lieu')}><I n="ear" />Écouter en wolof</button>
      {placed && <p className="ok" role="status"><I n="check" />La position est gardée. Tes invités auront l’itinéraire.</p>}
      <div className="list">
        <Row on={how === 'here'} title="J’y suis en ce moment" sub={busy && how === 'here' ? 'Un instant…' : 'Ton téléphone donne la position'} onClick={here} />
        <Row on={how === 'link'} title="Coller un lien Google Maps ou Yango" onClick={() => { setHow('link'); setError(''); }} />
      </div>
      {how === 'link' && <div className="add"><input id="link" type="url" aria-label="Le lien du lieu" value={link} placeholder="https://maps.app.goo.gl/…" onChange={(e) => setLink(e.target.value)} /><button type="button" aria-label="Garder ce lieu" disabled={busy} onClick={() => void paste()}><I n="check" /></button></div>}
      <div className="foot">{error && <p className="err" role="alert">{error}</p>}<button type="button" className="cta" disabled={busy || left > 0} onClick={onDone}>{party.photos.length && placed ? 'Fabriquer mon invitation' : 'Continuer, je complète plus tard'}</button></div>
    </>
  );
}

const PIECES: Partial<Record<Files['ready'][number], { file: string; name: string; about: string; saved: string }>> = {
  VIDEO: { file: 'annonce.mp4', name: 'La vidéo', about: 'à mettre en statut', saved: 'annonce' },
  STORY: { file: 'story.png', name: 'L’affiche', about: 'à partager', saved: 'affiche' },
  PRINT: { file: 'imprimee.png', name: 'L’affiche à imprimer', about: 'format A5', saved: 'affiche-a-imprimer' },
  GUEST_PDF: { file: 'invitation.pdf', name: 'L’invitation en PDF', about: 'à envoyer', saved: 'invitation' },
};
const ORDER = ['VIDEO', 'STORY', 'PRINT', 'GUEST_PDF'] as const;

type ReadyProps = { party: Party; onChange: (party: Party) => void; onExpired: () => void; onPhotos: () => void; onEdit: () => void };
/** L'invitation est prête : la partager, prendre ses fichiers, lire les réponses. */
export function ReadyToShare({ party, onChange, onExpired, onPhotos, onEdit }: ReadyProps) {
  const [ready, setReady] = useState<Ready>();
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [round, setRound] = useState(0);
  const { id, slug } = party;
  useEffect(() => {
    let alive = true;
    void finish(id).then((answer) => {
      if (!alive) return;
      if (answer.expired) return onExpired();
      if (answer.error !== undefined) return setError(answer.error);
      setReady(answer);
      onChange(answer.party);
    });
    return () => { alive = false; };
  }, [id, round]);

  if (error) return <><p className="err" role="alert">{error}</p><button type="button" className="cta" onClick={() => { setError(''); setRound(round + 1); }}>Réessayer</button></>;
  if (!ready) return <p className="sub" role="status">On prépare ton invitation…</p>;

  const answers = fromParty(ready.party);
  const names = who(answers);
  const { party: kind, baby } = answers;
  const hosts = baby.parents.filter(Boolean).join(' et ');
  const news = kind === 'WEDDING' ? `${names} se marient !` : kind === 'BIRTHDAY' ? `${answers.birthday.host === 'SURPRISE' ? 'Chut, c’est une surprise ! ' : ''}Anniversaire ${of(heroes(answers).join(' et '))}.` : baby.secret ? `Baptême chez ${hosts} : ${twins(answers) ? 'deux prénoms seront donnés' : 'un prénom sera donné'}.` : `Baptême de ${names}.`;
  const site = answers.pack !== 'FILES';
  const base = `/apercu/${ready.files.token}`;
  const link = () => `${location.origin}/i/${slug}`;
  // L'adresse change avec la fiche et les photos : le navigateur ne montre jamais l'ancienne affiche.
  const version = [...JSON.stringify([ready.party.details, ready.party.photos])].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7).toString(36);
  const copy = () => void navigator.clipboard.writeText(link()).then(() => setCopied(true), () => {});
  return (
    <>
      <div className="done"><img src={`${base}/story.png?v=${version}`} alt={`L’affiche de ${names}`} width={200} height={356} /></div>
      {site && (
        <div className="list">
          <button type="button" className="cta" onClick={() => window.open(whatsApp(`${news} Voici votre invitation : ${link()}`), '_blank', 'noopener')}><I n="send" />Envoyer sur WhatsApp</button>
          <div className="pair"><a className="ghost" href={`/i/${slug}`} target="_blank" rel="noopener">Voir le site</a><button type="button" className="ghost" onClick={copy}><I n={copied ? 'check' : 'copy'} />{copied ? 'Copié' : 'Copier le lien'}</button></div>
        </div>
      )}
      {kind === 'BAPTISM' && baby.secret && <Reveal party={ready.party} many={twins(answers)} site={site} onExpired={onExpired} onDone={(told) => { onChange(told); setReady({ ...ready, party: told }); }} />}
      <h2>{site ? 'Tes fichiers' : 'Tes fichiers sont prêts'}</h2>
      <div className="list">
        {ORDER.filter((k) => ready.files.ready.includes(k)).map((k) => {
          const piece = PIECES[k]!;
          return <a key={k} className="file" href={`${base}/${piece.file}?v=${version}`} download={`${piece.saved}-${{ WEDDING: 'mariage', BAPTISM: 'bapteme', BIRTHDAY: 'anniversaire' }[kind]}${piece.file.slice(piece.file.lastIndexOf('.'))}`}><span><strong>{piece.name}</strong><small>{piece.about}</small></span><I n="down" /></a>;
        })}
      </div>
      {ready.files.ready.includes('VIDEO') && <p className="fine">La vidéo se fabrique quand tu la demandes : attends une minute la première fois.</p>}
      {site && <FromGuests party={ready.party} souvenirs={answers.pack === 'SOUVENIRS'} onExpired={onExpired} />}
      <h2>Changer quelque chose</h2>
      <div className="list">
        <button type="button" className="ghost" onClick={onPhotos}><I n="cam" />Mes photos et la position</button>
        <button type="button" className="ghost" onClick={onEdit}><I n="edit" />Les dates, les lieux, les prénoms</button>
      </div>
      <p className="fine">Ferme cette page sans crainte : tu retrouves ta fête ici avec ton numéro.</p>
    </>
  );
}

/** Le prénom gardé secret : la famille l'écrit le jour venu, et l'invitation le montre aussitôt. */
function Reveal({ party, many, site, onExpired, onDone }: { party: Party; many: boolean; site: boolean; onExpired: () => void; onDone: (party: Party) => void }) {
  const [names, setNames] = useState(['', '']);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const send = async () => {
    const given = names.slice(0, many ? 2 : 1).map((n) => n.trim());
    if (given.some((n) => !n)) return setError(many ? 'Écris les deux prénoms.' : 'Écris le prénom.');
    setBusy(true);
    const answer = await reveal(party.id, given);
    setBusy(false);
    if (answer.expired) return onExpired();
    if (answer.error !== undefined) return setError(answer.error);
    onDone(answer.party);
  };
  return (
    <>
      <h2>{many ? 'Les prénoms sont donnés ?' : 'Le prénom est donné ?'}</h2>
      <p className="sub">{site ? 'Dès que tu le dévoiles, tes invités le voient sur le site, sous le même lien.' : 'Dès que tu le dévoiles, l’affiche, la vidéo et le PDF le montrent.'}</p>
      {(many ? ['Le premier prénom', 'Le deuxième prénom'] : ['Le prénom']).map((label, i) => (
        <label key={label}>{label}<input id={`given${i}`} value={names[i]} maxLength={60} autoComplete="off" autoCapitalize="words" onChange={(e) => { setError(''); setNames(names.map((n, k) => (k === i ? e.target.value : n))); }} /></label>
      ))}
      {error && <p className="err" role="alert">{error}</p>}
      <button type="button" className="cta" disabled={busy} onClick={() => void send()}>{busy ? 'Un instant…' : many ? 'Dévoiler les prénoms' : 'Dévoiler le prénom'}</button>
    </>
  );
}

/** Les réponses, et ce que les invités ont laissé : rien ne paraît sur le site sans « Garder ». */
function FromGuests({ party, souvenirs, onExpired }: { party: Party; souvenirs: boolean; onExpired: () => void }) {
  const [news, setNews] = useState<Guests>();
  const [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    void guests(party.id, souvenirs).then((answer) => {
      if (!alive) return;
      if (answer.expired) return onExpired();
      if (answer.error !== undefined) return setError(answer.error);
      setNews(answer);
    });
    return () => { alive = false; };
  }, [party.id, souvenirs]);
  const choose = async (item: FromGuest, keep: boolean) => {
    const answer = await decide(party.id, item, keep);
    if (answer.expired) return onExpired();
    setError(answer.error ?? '');
    if (answer.done) setNews((n) => n && { ...n, waiting: n.waiting.filter((w) => w.id !== item.id) });
  };
  return (
    <>
      <h2>Les réponses de tes invités</h2>
      {error && <p className="err" role="alert">{error}</p>}
      {news && (news.replies.total === 0 ? <p className="sub">Personne n’a encore répondu. Envoie le lien, les réponses arrivent ici.</p> : (
        <>
          <p className="count"><b>{news.replies.people}</b> {news.replies.people > 1 ? 'personnes viennent' : 'personne vient'}{news.replies.children > 0 && `, dont ${news.replies.children} ${news.replies.children > 1 ? 'enfants' : 'enfant'}`}, <b>{news.replies.total}</b> {news.replies.total > 1 ? 'réponses' : 'réponse'}</p>
          <ul className="replies">{news.replies.replies.map((r, i) => <li key={i}><strong>{r.name}</strong><span>{r.attending ? (r.partySize > 1 ? `Vient à ${r.partySize}` : 'Vient') : 'Ne vient pas'}{r.children > 0 && `, dont ${r.children} ${r.children > 1 ? 'enfants' : 'enfant'}`}</span>{r.allergies && <p>Allergies : {r.allergies}</p>}{r.message && <p>{r.message}</p>}</li>)}</ul>
        </>
      ))}
      {news && news.waiting.length > 0 && (
        <>
          <h2>À garder ou non</h2>
          <p className="sub">Tes invités ont laissé ceci. Rien ne paraît sur le site avant ton accord.</p>
          <div className="list">
            {news.waiting.map((w) => (
              <article key={w.id} className="gift">
                {w.kind === 'memories' && <img src={`/photos/${w.id}?petite`} alt={`Photo de ${w.name || 'un invité'}`} />}
                <div><strong>{w.name || 'Un invité'}</strong>{w.message && <p>{w.message}</p>}{w.voice && <audio src={`/voix/${w.id}`} controls preload="none" />}</div>
                <div className="pair"><button type="button" className="cta" onClick={() => void choose(w, true)}>Garder</button><button type="button" className="ghost" onClick={() => void choose(w, false)}>Enlever</button></div>
              </article>
            ))}
          </div>
        </>
      )}
    </>
  );
}
