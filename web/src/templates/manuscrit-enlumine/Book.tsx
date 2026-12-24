import type { ReactNode } from 'react';

const IMG = '/templates/manuscrit-enlumine';

/** Le livre de cuir posé sur la soie : sa première page, et sa couverture qui tourne avec les prénoms. Le chapelet n'est là que pour un mariage musulman. */
export function Book({ muslim, lazy, children }: { muslim: boolean; lazy?: boolean; children: ReactNode }) {
  const picture = (name: string, className?: string) => (
    <img className={className} src={`${IMG}/${name}.webp`} alt="" {...(lazy ? { loading: 'lazy' } : { fetchPriority: 'high' })} />
  );
  return (
    <span className="table">
      {picture('table')}
      {picture('livre')}
      <span className="shade" />
      {muslim && picture('chapelet')}
      <span className="cover">
        {picture('verso', 'back')}
        <span className="front">{picture('couverture')}<span className="label">{children}</span></span>
      </span>
    </span>
  );
}
