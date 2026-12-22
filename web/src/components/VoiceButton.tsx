'use client';

import type { ReactNode } from 'react';
import type { Language } from '@/lib/api';
import { type Clip, useVoice } from './voice';

type Props = { clip: Clip; language: Language; label?: string; className: string; children: ReactNode };

export function VoiceButton({ clip, language, label, className, children }: Props) {
  const { playing, toggle } = useVoice(clip, language);
  return (
    <button type="button" className={className} aria-label={label} aria-pressed={playing} onClick={toggle}>
      {children}
    </button>
  );
}
