'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** Passe seul à l'écran suivant : personne n'a à deviner qu'il faut toucher. */
export function AutoAdvance({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.replace(to), 1800);
    return () => clearTimeout(t);
  }, [router, to]);
  return null;
}
