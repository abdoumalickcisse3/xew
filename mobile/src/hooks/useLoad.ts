import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { messageOf } from '@/api';

/** Charge à chaque retour sur l'écran, et garde ce qui est déjà affiché pendant ce temps. */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<string>();
  const reload = useCallback(() => {
    let current = true;
    setError(undefined);
    load().then((d) => current && setData(d), (e: unknown) => current && setError(messageOf(e)));
    return () => { current = false; };
  }, [load]);
  useFocusEffect(reload);
  return { data, error, reload };
}
