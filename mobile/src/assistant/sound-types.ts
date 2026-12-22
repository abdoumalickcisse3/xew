/** Le micro et le haut-parleur pendant une conversation. Les temps sont en secondes. */
export type Sound = {
  now: () => number;
  /** Joue un bloc à l'instant demandé et rend de quoi l'arrêter. */
  play: (pcm: Int16Array, rate: number, at: number, ended: () => void) => () => void;
  close: () => void;
};

export type OnMicrophone = (pcm: Int16Array<ArrayBuffer>, peak: number) => void;
/** Sans `onMicrophone`, le micro reste fermé. */
export type OpenSound = (onMicrophone?: OnMicrophone) => Promise<Sound>;

export class MicrophoneRefused extends Error {}
