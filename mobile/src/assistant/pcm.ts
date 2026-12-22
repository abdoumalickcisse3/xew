/** Ce que Google attend du micro : 16 000 mesures par seconde, sur 16 bits. */
export const MICROPHONE_RATE = 16_000;

/** Convertit un bloc du micro. Certains téléphones n'enregistrent qu'à 44 100 ou 48 000 mesures par seconde. */
export function toPcm(samples: Float32Array, rate: number): { pcm: Int16Array<ArrayBuffer>; peak: number } {
  const length = Math.round((samples.length * MICROPHONE_RATE) / rate);
  const pcm = new Int16Array(length);
  let peak = 0;
  for (let i = 0; i < length; i++) {
    const from = Math.floor((i * samples.length) / length);
    const to = Math.max(from + 1, Math.floor(((i + 1) * samples.length) / length));
    let sum = 0;
    for (let j = from; j < to; j++) sum += samples[j]!;
    const value = Math.max(-1, Math.min(1, sum / (to - from)));
    peak = Math.max(peak, Math.abs(value));
    pcm[i] = value * 32767;
  }
  return { pcm, peak };
}

export function toFloat(pcm: Int16Array, into: Float32Array) {
  for (let i = 0; i < pcm.length; i++) into[i] = pcm[i]! / 32768;
}

export const toBase64 = (pcm: Int16Array) => {
  let s = '';
  for (const byte of new Uint8Array(pcm.buffer)) s += String.fromCharCode(byte);
  return btoa(s);
};

export function fromBase64(data: string) {
  const s = atob(data);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return new Int16Array(bytes.buffer);
}
