import { Icon } from './Icon';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0'];

/** De grandes touches, plus faciles que le clavier du téléphone. Le clavier physique et le collage marchent aussi. */
export function Keypad({ onKey, onErase }: { onKey: (digit: string) => void; onErase: () => void }) {
  return (
    <div className="keypad">
      {KEYS.map((k) => (k ? <button key={k} type="button" onClick={() => onKey(k)}>{k}</button> : <span key="vide" />))}
      <button type="button" aria-label="Effacer" onClick={onErase}><Icon name="back" weight={2.2} /></button>
    </div>
  );
}
