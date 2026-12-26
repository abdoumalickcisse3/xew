'use client';

import { type ReactNode, useEffect, useState } from 'react';
import { type Answers, firstName, type Style } from './sheet';

type Draw = (style: Style, sheet: { religion: string; names: string[]; moments: object[]; site: boolean }) => Promise<ReactNode>;
/** Écrit par scripts/posters.mjs : le vrai code des affiches, sans rien du serveur. */
const SCRIPT = '/affiches/affiches.mjs';
let loading: Promise<{ draw: Draw }> | undefined;
const load = () => (loading ??= import(/* webpackIgnore: true */ /* turbopackIgnore: true */ SCRIPT).catch((e) => { loading = undefined; throw e; }));

/** L'affiche du vrai modèle, dessinée avec la fiche en cours. Ce qui manque encore est remplacé par un exemple. */
export function Poster({ answers, style, width }: { answers: Answers; style: Style; width: number }) {
  const [drawn, setDrawn] = useState<ReactNode>(null);
  const { her, him, religion, moments, main, pack } = answers;
  const sheet = JSON.stringify([her, him, religion, moments, main, pack]);
  useEffect(() => {
    let alive = true;
    const chief = moments[main] ?? moments[0];
    const filled = moments.map((m) => ({ name: m.name, main: m === chief, date: m.date || chief?.date || EXAMPLE.date, time: m.time || null, place: m.place || chief?.place || EXAMPLE.place, landmark: m.mark || null }));
    // Un court répit : on ne redessine pas à chaque lettre.
    const wait = setTimeout(() => {
      load().then(({ draw }) => draw(style, { religion: religion || 'OTHER', names: [firstName(her) || 'Elle', firstName(him) || 'Lui'], moments: filled.length ? filled : [EXAMPLE], site: pack !== 'FILES' }))
        .then((poster) => alive && setDrawn(poster), () => {});
    }, 120);
    return () => { alive = false; clearTimeout(wait); };
    // `sheet` résume toutes les réponses.
  }, [sheet, style]);
  return (
    <div className="affiche" aria-hidden="true" style={{ width, height: (width * 16) / 9 }}>
      <link rel="stylesheet" href="/affiches/polices.css" precedence="default" />
      <div style={{ transform: `scale(${width / 1080})` }}>{drawn}</div>
      <i>aperçu</i>
    </div>
  );
}

const EXAMPLE = { name: 'Réception', main: true, date: '2027-06-12', time: null, place: 'Dakar', landmark: null };
