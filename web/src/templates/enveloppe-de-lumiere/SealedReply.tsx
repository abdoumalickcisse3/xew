'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

/** Le sceau à toucher pour répondre. Le formulaire se déplie dessous. */
export function SealedReply({ seal, children }: { seal: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const letter = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) letter.current!.querySelector('input')?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div className={open ? 'sealed open' : 'sealed'}>
      <button type="button" className="press" aria-expanded={open} onClick={() => setOpen(true)} disabled={open}>
        {seal}
        <span className="caps">Touchez le sceau pour répondre</span>
      </button>
      <div className="unfold" inert={!open}><div ref={letter}>{children}</div></div>
    </div>
  );
}
