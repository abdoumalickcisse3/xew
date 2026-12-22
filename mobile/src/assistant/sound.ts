import { Platform } from 'react-native';
import { AudioContext, AudioManager, AudioRecorder } from 'react-native-audio-api';
import { MICROPHONE_RATE, toFloat, toPcm } from './pcm';
import { MicrophoneRefused, type OpenSound } from './sound-types';

// Comme pour un appel : le téléphone retire du micro la voix de l'agent, qui sort du haut-parleur.
function callMode() {
  AudioManager.setSystemOptions({
    ios: { category: 'playAndRecord', mode: 'voiceChat', options: ['defaultToSpeaker', 'allowBluetoothHFP'], notifyOthersOnDeactivation: true },
    // Ce réglage n'existe qu'à partir d'Android 12.
    ...(Platform.OS === 'android' && Platform.Version >= 31 && { android: { mode: 'inCommunication', communicationDevice: 'speaker' } }),
  });
}

export const openSound: OpenSound = async (onMicrophone) => {
  if (onMicrophone && (await AudioManager.requestRecordingPermissions()) !== 'Granted') throw new MicrophoneRefused();
  if (onMicrophone) callMode();
  await AudioManager.setAudioSessionActivity(true);
  const context = new AudioContext();
  let recorder: AudioRecorder | undefined;

  const close = () => {
    recorder?.clearOnAudioReady();
    void (async () => {
      await recorder?.stop();
      await context.close();
      await AudioManager.setAudioSessionActivity(false);
    })().catch((e) => console.warn(e));
  };

  if (onMicrophone) {
    recorder = new AudioRecorder({ androidInputPreset: 'voiceCommunication', iosVoiceProcessing: true });
    recorder.onAudioReady({ sampleRate: MICROPHONE_RATE, bufferLength: MICROPHONE_RATE / 25, channelCount: 1 }, ({ buffer, numFrames }) => {
      const { pcm, peak } = toPcm(buffer.getChannelData(0).subarray(0, numFrames), buffer.sampleRate);
      onMicrophone(pcm, peak);
    });
    const started = await recorder.start();
    if (started.status === 'error') {
      close();
      throw new Error(started.message);
    }
  }

  return {
    now: () => context.currentTime,
    play: (pcm, rate, at, ended) => {
      const buffer = context.createBuffer(1, pcm.length, rate);
      const samples = new Float32Array(pcm.length);
      toFloat(pcm, samples);
      buffer.copyToChannel(samples, 0);
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.onended = ended;
      source.start(at);
      return () => source.stop();
    },
    close,
  };
};
