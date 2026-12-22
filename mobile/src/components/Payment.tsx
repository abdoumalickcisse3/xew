import { useEffect, useState } from 'react';
import { AppState, Linking, View } from 'react-native';
import { getPaymentLink, messageOf } from '@/lib/api';
import { WEB_URL } from '@/lib/config';
import { ErrorText } from './ErrorText';
import { fcfa, PriceCard, type Sheet } from './FactCard';
import { PrimaryButton } from './PrimaryButton';

/** Le prix accepté et son bouton. On paie sur le site, dans le vrai navigateur : Wave ne s'ouvre pas dans une application. */
export function Payment({ sheet, onReturn }: { sheet: Sheet; onReturn: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // De retour du navigateur, on demande au serveur si l'argent est arrivé.
  useEffect(() => {
    const watch = AppState.addEventListener('change', (state) => state === 'active' && onReturn());
    return () => watch.remove();
  }, [onReturn]);

  const pay = async () => {
    setBusy(true);
    setError('');
    try {
      const { token } = await getPaymentLink(sheet.id);
      await Linking.openURL(`${WEB_URL}/payer/${token}`);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  const price = sheet.paidXof ?? sheet.acceptedXof ?? 0;
  return (
    <View style={{ gap: 14 }}>
      <PriceCard sheet={sheet} price={price} paid={Boolean(sheet.paidXof)} />
      {!sheet.paidXof && <PrimaryButton icon="lock" disabled={busy} onPress={pay}>{`Payer ${fcfa(price)}`}</PrimaryButton>}
      {error ? <ErrorText>{error}</ErrorText> : null}
    </View>
  );
}
