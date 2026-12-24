import { type AudioPlayer, createAudioPlayer } from 'expo-audio';
import { useEffect, useState } from 'react';
import type { Language } from '@/api';

// Les fichiers sont dans l'application : l'aide parle même sans réseau.
const CLIPS = {
  langue: { WO: require('../../assets/voice/wo-langue.mp3'), FR: require('../../assets/voice/fr-langue.mp3') },
  salut: { WO: require('../../assets/voice/wo-salut.mp3'), FR: require('../../assets/voice/fr-salut.mp3') },
  numero: { WO: require('../../assets/voice/wo-numero.mp3'), FR: require('../../assets/voice/fr-numero.mp3') },
  accueil: { WO: require('../../assets/voice/wo-accueil.mp3'), FR: require('../../assets/voice/fr-accueil.mp3') },
  mariage: { WO: require('../../assets/voice/wo-mariage.mp3'), FR: require('../../assets/voice/fr-mariage.mp3') },
  bapteme: { WO: require('../../assets/voice/wo-bapteme.mp3'), FR: require('../../assets/voice/fr-bapteme.mp3') },
  anniversaire: { WO: require('../../assets/voice/wo-anniversaire.mp3'), FR: require('../../assets/voice/fr-anniversaire.mp3') },
  'sur-mesure': { WO: require('../../assets/voice/wo-sur-mesure.mp3'), FR: require('../../assets/voice/fr-sur-mesure.mp3') },
  lieu: { WO: require('../../assets/voice/wo-lieu.mp3'), FR: require('../../assets/voice/fr-lieu.mp3') },
  style: { WO: require('../../assets/voice/wo-style.mp3'), FR: require('../../assets/voice/fr-style.mp3') },
  photos: { WO: require('../../assets/voice/wo-photos.mp3'), FR: require('../../assets/voice/fr-photos.mp3') },
} as const;

/** La durée affichée à côté de la phrase. */
export const CLIP_SECONDS = { salut: 4, lieu: 5, style: 4, photos: 5 };

export type Clip = keyof typeof CLIPS;

// Une seule voix à la fois, même quand deux boutons sont touchés l'un après l'autre.
let current: { player: AudioPlayer; stopped: () => void } | undefined;

export function stopVoice() {
  const last = current;
  current = undefined;
  last?.player.pause();
  last?.player.remove();
  last?.stopped();
}

/** Lit un son, de l'application ou d'internet. Un second appui l'arrête. */
export function useSound(source: number | { uri: string }) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => stopVoice, []);

  const toggle = () => {
    stopVoice();
    if (playing) return;
    const mine = { player: createAudioPlayer(source), stopped: () => setPlaying(false) };
    current = mine;
    setPlaying(true);
    mine.player.addListener('playbackStatusUpdate', (s) => s.didJustFinish && current === mine && stopVoice());
    mine.player.play();
  };
  return { playing, toggle };
}

/** L'aide enregistrée dans la langue choisie. */
export const useVoice = (clip: Clip, language: Language) => useSound(CLIPS[clip][language]);
