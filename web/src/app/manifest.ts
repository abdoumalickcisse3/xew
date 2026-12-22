import type { MetadataRoute } from 'next';

/** Permet d'ajouter Xew à l'écran d'accueil du téléphone, comme une application. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Xew',
    short_name: 'Xew',
    description: 'Raconte ta fête, Xew crée ton invitation.',
    lang: 'fr',
    start_url: '/',
    display: 'standalone',
    background_color: '#0E4D55',
    theme_color: '#0E4D55',
    icons: [
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
