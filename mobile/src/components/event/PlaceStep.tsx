import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { messageOf, saveLocation } from '@/api';
import { currentPosition, PositionError } from '@/event/position';
import { colors, fonts } from '@/theme';
import type { StepProps } from './AfterPayment';
import { Prompt } from '@/components/assistant/Bubble';
import { ErrorText } from '@/components/ui/ErrorText';
import { FactCard } from '@/components/assistant/FactCard';
import { Icon } from '@/components/ui/Icon';
import { Press } from '@/components/ui/Press';
import { Txt } from '@/components/ui/Txt';

/** Écran « Lieu » du prototype. Le lien Google Maps des invités est créé par le site, à partir de la position. */
export function PlaceStep({ sheet, language, talking, onChange, tell, onDone }: StepProps & { onDone: () => void }) {
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const known = Boolean(sheet.details.location);

  const save = async (find: () => Promise<Parameters<typeof saveLocation>[1]>) => {
    setBusy(true);
    setError('');
    try {
      onChange(await saveLocation(sheet.id, await find()));
      setLink('');
      tell('La position est arrivée et la carte s’affiche. Demande si c’est bien là. Si oui, il suffit de toucher « C’est bon ».');
      return true;
    } catch (e) {
      setError(e instanceof PositionError ? e.message : messageOf(e));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const here = () => save(async () => ({ position: await currentPosition() }));
  // Un lien collé compte, même si la personne passe directement à la suite.
  const finish = async () => {
    if (!link.trim() || (await save(async () => ({ link: link.trim() })))) onDone();
  };

  return (
    <View style={{ gap: 12 }}>
      {!talking && <Prompt clip="lieu" language={language} wolof="Baax na, paiement bi jàll na ! Fête bi, fan la di am ?" french="Super, le paiement est arrivé ! La fête, ça se passe où ?" />}
      <FactCard fact="place" sheet={sheet} price={0} />
      <View accessibilityLiveRegion="polite" style={styles.state}>
        {known && <Icon name="check" size={18} weight={2.6} color={colors.vert} />}
        <Txt size={13} line={18} weight={known ? 600 : 400} color={known ? colors.petrole : colors.gris} style={{ flexShrink: 1 }}>
          {busy ? 'Un instant…' : known ? 'Position gardée. Tes invités verront la carte.' : 'Touche « Ma position » si tu es sur place. Sinon, colle un lien Google Maps ou Yango.'}
        </Txt>
      </View>
      <TextInput
        accessibilityLabel="Lien Google Maps ou Yango" placeholder="Lien Google Maps ou Yango" placeholderTextColor={colors.gris} maxLength={2000} maxFontSizeMultiplier={1.2}
        autoCapitalize="none" autoCorrect={false} returnKeyType="done" editable={!busy} value={link} onChangeText={setLink} onSubmitEditing={() => void (link.trim() && save(async () => ({ link: link.trim() })))} style={styles.input}
      />
      {error ? <ErrorText>{error}</ErrorText> : null}
      <View style={styles.buttons}>
        <Press label="Ma position" disabled={busy} onPress={here} style={[styles.button, styles.outlined, busy && { opacity: 0.5 }]}>
          <Icon name="pin" color={colors.petrole} /><Txt size={15} weight={600} color={colors.petrole}>Ma position</Txt>
        </Press>
        <Press label="C’est bon" disabled={busy} onPress={finish} style={[styles.button, { backgroundColor: colors.abricot }, busy && { opacity: 0.5 }]}>
          <Icon name="check" weight={2.2} color={colors.blanc} /><Txt size={17} weight={600} color={colors.blanc}>C’est bon</Txt>
        </Press>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  state: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 },
  input: { height: 48, paddingHorizontal: 16, borderWidth: 1.5, borderColor: colors.sable, borderRadius: 24, backgroundColor: colors.blanc, fontFamily: fonts[400], fontSize: 15, color: colors.abysse },
  buttons: { flexDirection: 'row', gap: 14 },
  button: { flex: 1, flexDirection: 'row', gap: 8, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  outlined: { borderWidth: 1.5, borderColor: colors.petrole },
});
