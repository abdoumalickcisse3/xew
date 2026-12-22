import { useState } from 'react';
import type { EventResponse, Language } from '@/lib/api';
import type { Sheet } from './FactCard';
import { PhotosStep } from './PhotosStep';
import { PlaceStep } from './PlaceStep';

export type StepProps = { sheet: Sheet; language: Language; onChange: (event: EventResponse) => void };

/** Une fois la formule payée : le lieu exact, puis les photos. */
export function AfterPayment(props: StepProps) {
  const [step, setStep] = useState<'place' | 'photos'>(props.sheet.details.location ? 'photos' : 'place');
  return step === 'place' ? <PlaceStep {...props} onDone={() => setStep('photos')} /> : <PhotosStep {...props} onPlace={() => setStep('place')} />;
}
