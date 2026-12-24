'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Arrow, Finger } from './Guide';

/** Le sceau, ou le bijou, à toucher pour répondre. Le formulaire se déplie dessous. */
export function SealedReply({ seal, hint = 'Touchez le sceau pour répondre', children }: { seal: ReactNode; hint?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const letter = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) letter.current!.querySelector('input')?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div className={open ? 'sealed open' : 'sealed'}>
      <button type="button" className="press" aria-expanded={open} onClick={() => setOpen(true)} disabled={open}>
        <span className="target">{seal}<Finger /></span>
        <Arrow />
        <span className="caps">{hint}</span>
      </button>
      <div className="unfold" inert={!open}><div ref={letter}>{children}</div></div>
    </div>
  );
}
