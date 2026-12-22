import { useState } from 'react';
import type { EventResponse, Language } from '@/api';
import type { Sheet } from '@/components/assistant/FactCard';
import { PhotosStep } from './PhotosStep';
import { PlaceStep } from './PlaceStep';
import { StyleStep } from './StyleStep';

export type StepProps = { sheet: Sheet; language: Language; onChange: (event: EventResponse) => void;
  /** L'agent parle déjà : il pose lui-même les questions. */
  talking: boolean;
  /** Dit à l'agent ce qui vient de se passer sur l'écran. */
  tell: (what: string) => void;
};

/** Une fois la formule payée : le lieu exact, le modèle, puis les photos. */
export function AfterPayment(props: StepProps) {
  const { location, style } = props.sheet.details;
  const next = style ? 'photos' : 'style';
  const [step, setStep] = useState<'place' | 'style' | 'photos'>(location ? next : 'place');
  if (step === 'place') {
    return <PlaceStep {...props} onDone={() => { setStep(next); props.tell(`La personne a fini avec le lieu. L’écran montre maintenant ${next === 'style' ? 'les modèles d’invitation' : 'les boutons pour les photos'}.`); }} />;
  }
  if (step === 'style') return <StyleStep {...props} onDone={() => setStep('photos')} />;
  return <PhotosStep {...props} onPlace={() => setStep('place')} onStyle={() => setStep('style')} />;
}
