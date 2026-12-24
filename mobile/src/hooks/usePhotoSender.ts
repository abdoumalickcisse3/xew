import { getPendingResultAsync, type ImagePickerResult, launchCameraAsync, launchImageLibraryAsync, requestCameraPermissionsAsync } from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { messageOf } from '@/api';
import { prepare } from '@/event/photos';

type Options = {
  /** Combien de photos peuvent encore partir. */
  room: number;
  send: (photo: FormData) => Promise<unknown>;
  /** Une fois tout envoyé, avec le nombre de photos arrivées. */
  onDone?: (arrived: number) => void;
};

/** Choisir ou prendre des photos, puis les envoyer : le même chemin pour l'invitation et pour l'album. */
export function usePhotoSender({ room, send, onDone }: Options) {
  const [waiting, setWaiting] = useState<string[]>([]);
  const [error, setError] = useState('');
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => { here.current = false; };
  }, []);

  const sendAll = async (result: ImagePickerResult) => {
    if (result.canceled) return;
    const uris = result.assets.map((a) => a.uri).slice(0, room);
    setError('');
    setWaiting(uris);
    // L'une après l'autre : le réseau d'un téléphone n'en porte pas plus, et l'ordre choisi est gardé.
    let arrived = 0;
    for (const [i, uri] of uris.entries()) {
      if (!here.current) return;
      try {
        await send(await prepare(uri));
        arrived++;
      } catch (e) {
        const lost = uris.length - i;
        setError(`${messageOf(e)} ${lost > 1 ? `${lost} photos ne sont pas parties.` : 'La photo n’est pas partie.'}`);
        break;
      }
      setWaiting(uris.slice(i + 1));
    }
    setWaiting([]);
    if (arrived) onDone?.(arrived);
  };

  // Sur un petit téléphone, Android peut fermer Xew pendant que l'appareil photo est ouvert. La photo prise n'est pas perdue.
  const recover = useRef(sendAll);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    getPendingResultAsync().then((r) => { if (r && 'assets' in r) void recover.current(r); }, () => {});
  }, []);

  const attempt = async (open: () => Promise<ImagePickerResult | undefined>) => {
    try {
      const result = await open();
      if (result) await sendAll(result);
    } catch {
      setError('Je n’arrive pas à ouvrir tes photos. Réessaie.');
    }
  };
  const pick = () => attempt(() => launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, orderedSelection: true, selectionLimit: room }));
  const shoot = () => attempt(async () => {
    if ((await requestCameraPermissionsAsync()).granted) return launchCameraAsync({ mediaTypes: ['images'] });
    setError('Autorise l’appareil photo dans les réglages du téléphone, ou choisis dans la galerie.');
  });
  return { waiting, error, setError, pick, shoot };
}
