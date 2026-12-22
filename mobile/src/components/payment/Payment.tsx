import { useEffect, useState } from 'react';
import { AppState, Linking, View } from 'react-native';
import { getPaymentLink, messageOf } from '@/api';
import { WEB_URL } from '@/config/urls';
import { ErrorText } from '@/components/ui/ErrorText';
import { fcfa, PriceCard, type Sheet } from '@/components/assistant/FactCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';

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

  const price = sheet.acceptedXof ?? 0;
  return (
    <View style={{ gap: 14 }}>
      <PriceCard sheet={sheet} price={price} />
      <PrimaryButton icon="lock" disabled={busy} onPress={pay}>{`Payer ${fcfa(price)}`}</PrimaryButton>
      {error ? <ErrorText>{error}</ErrorText> : null}
    </View>
  );
}
