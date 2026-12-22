// Seulement pour voir et tester l'application dans un navigateur : elle n'est pas publiée sur le web.
import { toFloat, toPcm } from './pcm';
import { MicrophoneRefused, type OpenSound } from './sound-types';

const CAPTURE = `registerProcessor('capture', class extends AudioWorkletProcessor {
  blocks = [];
  process([input]) {
    if (!input[0]) return true;
    this.blocks.push(...input[0]);
    const size = Math.round(sampleRate / 25);
    while (this.blocks.length >= size) this.port.postMessage(Float32Array.from(this.blocks.splice(0, size)));
    return true;
  }
});`;

export const openSound: OpenSound = async (onMicrophone) => {
  const context = new AudioContext();
  await context.resume();
  let microphone: MediaStream | undefined;
  if (onMicrophone) {
    microphone = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).catch(() => { throw new MicrophoneRefused(); });
    await context.audioWorklet.addModule(URL.createObjectURL(new Blob([CAPTURE], { type: 'text/javascript' })));
    const capture = new AudioWorkletNode(context, 'capture');
    capture.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
      const { pcm, peak } = toPcm(data, context.sampleRate);
      onMicrophone(pcm, peak);
    };
    context.createMediaStreamSource(microphone).connect(capture);
  }
  return {
    now: () => context.currentTime,
    play: (pcm, rate, at, ended) => {
      const buffer = context.createBuffer(1, pcm.length, rate);
      toFloat(pcm, buffer.getChannelData(0));
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.onended = ended;
      source.start(at);
      return () => source.stop();
    },
    close: () => {
      microphone?.getTracks().forEach((t) => t.stop());
      void context.close();
    },
  };
};
