// Réduit le micro à 16 kHz, par blocs de 40 ms, dans le fil audio du navigateur.
const SAMPLES = 640;

registerProcessor('voice-capture', class extends AudioWorkletProcessor {
  buffer = [];

  process([input]) {
    const channel = input[0];
    if (!channel) return true;
    this.buffer.push(...channel);
    const size = Math.round(sampleRate * 0.04);
    while (this.buffer.length >= size) {
      const block = this.buffer.splice(0, size);
      const pcm = new Int16Array(SAMPLES);
      let peak = 0;
      for (let i = 0; i < SAMPLES; i++) {
        const from = Math.floor((i * size) / SAMPLES);
        const to = Math.max(from + 1, Math.floor(((i + 1) * size) / SAMPLES));
        let sum = 0;
        for (let j = from; j < to; j++) sum += block[j];
        const value = sum / (to - from);
        peak = Math.max(peak, Math.abs(value));
        pcm[i] = Math.max(-1, Math.min(1, value)) * 32767;
      }
      this.port.postMessage({ pcm, peak }, [pcm.buffer]);
    }
    return true;
  }
});
