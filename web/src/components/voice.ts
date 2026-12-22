'use client';

import { useEffect, useState } from 'react';
import type { Language } from '@/lib/api';

export type Clip = 'langue' | 'salut' | 'numero' | 'accueil' | 'mariage' | 'bapteme' | 'anniversaire' | 'sur-mesure';

// Une seule voix à la fois, même quand deux boutons sont touchés l'un après l'autre.
let current: { audio: HTMLAudioElement; stop: () => void } | undefined;
const stop = () => {
  current?.audio.pause();
  current?.stop();
  current = undefined;
};

/** Lit une aide enregistrée dans la langue choisie. Un second appui l'arrête. */
export function useVoice(clip: Clip, language: Language) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => stop, []);

  const toggle = () => {
    const wasPlaying = playing;
    stop();
    if (wasPlaying) return;
    const audio = new Audio(`/voice/${language.toLowerCase()}-${clip}.mp3`);
    const mine = { audio, stop: () => setPlaying(false) };
    current = mine;
    setPlaying(true);
    const finished = () => current === mine && stop();
    audio.addEventListener('ended', finished);
    audio.play().catch(finished);
  };
  return { playing, toggle };
}
