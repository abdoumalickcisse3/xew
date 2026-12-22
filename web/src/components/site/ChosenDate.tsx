'use client';

import { createContext, type ReactNode, useContext, useState } from 'react';

const Chosen = createContext<{ date?: string; choose: (date: string) => void }>({ choose: () => undefined });

/** La date cochée en bas de la page revient dans la démo. */
export function ChosenDateProvider({ children }: { children: ReactNode }) {
  const [date, choose] = useState<string>();
  return <Chosen value={{ date, choose }}>{children}</Chosen>;
}
export const useChosenDate = () => useContext(Chosen);
