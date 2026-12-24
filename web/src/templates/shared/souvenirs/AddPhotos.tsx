'use client';

import { useState } from 'react';
import { Arrow, Finger } from '../Guide';
import { sendToFamily } from './send';

const MOST = 10;
const SIDE = 2000;

/** Réduite sur le téléphone : un petit forfait suffit, et la photo arrive droite. */
async function shrink(file: File): Promise<{ blob: Blob; url: string }> {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const blob = await new Promise<Blob>((done, failed) => canvas.toBlob((b) => (b ? done(b) : failed(new Error('Photo illisible'))), 'image/jpeg', 0.86));
  return { blob, url: URL.createObjectURL(blob) };
}

/** Le gros bouton appareil photo du jour J. Chaque photo attend l'accord des mariés avant de paraître. */
export function AddPhotos({ slug, preview }: { slug: string; preview: boolean }) {
  const [name, setName] = useState('');
  const [sent, setSent] = useState<string[]>([]);
  const [left, setLeft] = useState(0);
  const [error, setError] = useState('');

  const add = async (files: File[]) => {
    setError('');
    const chosen = files.slice(0, MOST);
    setLeft(chosen.length);
    for (const file of chosen) {
      try {
        const { blob, url } = await shrink(file);
        const body = new FormData();
        body.set('photo', blob, 'photo.jpg');
        body.set('name', name);
        const problem = preview ? undefined : await sendToFamily(`/i/${slug}/photos`, body);
        if (problem) { setError(problem); break; }
        setSent((all) => [url, ...all]);
      } catch {
        setError('Une photo n’a pas pu être lue. Essayez avec une autre.');
      }
      setLeft((n) => n - 1);
    }
    setLeft(0);
  };

  return (
    <div className="sv-add">
      <label className="who">Votre prénom<input value={name} maxLength={40} autoComplete="given-name" placeholder="Pour signer vos photos" onChange={(e) => setName(e.target.value)} /></label>
      <label className="shutter">
        <input type="file" accept="image/*" multiple disabled={left > 0} aria-label="Choisir des photos" onChange={(e) => { void add([...(e.target.files ?? [])]); e.target.value = ''; }} />
        <svg viewBox="0 0 64 52" aria-hidden="true"><path d="M8 12h11l5-8h16l5 8h11a5 5 0 0 1 5 5v27a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V17a5 5 0 0 1 5-5Z" /><circle cx="32" cy="29" r="12" /></svg>
        {!sent.length && !left && <Finger />}
      </label>
      <Arrow />
      <p role="status">{left > 0 ? `Envoi en cours, encore ${left}` : sent.length ? 'Merci ! Les mariés vont les voir, puis les ajouter à l’album.' : 'Touchez l’appareil et choisissez vos photos'}</p>
      {error && <p className="msg erreur" role="alert">{error}</p>}
      {sent.length > 0 && <div className="polas">{sent.map((url) => <figure className="pola fall" key={url}><img src={url} alt="Votre photo" /><figcaption>Votre photo</figcaption></figure>)}</div>}
    </div>
  );
}
