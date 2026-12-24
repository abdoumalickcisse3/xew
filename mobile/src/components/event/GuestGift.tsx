import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { type GuestWord, type MemoryPhoto, messageOf, photoUrl, wordUrl } from '@/api';
import { useSound } from '@/assistant/voice';
import { Icon } from '@/components/ui/Icon';
import { Press } from '@/components/ui/Press';
import { Txt } from '@/components/ui/Txt';
import { colors } from '@/theme';

export type Gift = { photo: MemoryPhoto } | { word: GuestWord };
type Props = { gift: Gift; onKeep: () => Promise<void>; onRemove: () => Promise<void> };

/** Une photo ou un mot d'invité. Rien ne paraît sur le site avant « Garder » ; enlever demande un deuxième appui. */
export function GuestGift({ gift, onKeep, onRemove }: Props) {
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  const [error, setError] = useState('');
  const isPhoto = 'photo' in gift;
  const name = isPhoto ? gift.photo.guestName : gift.word.name;
  const approved = isPhoto ? gift.photo.approved : gift.word.approved;
  const what = isPhoto ? 'cette photo' : 'ce mot';
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={styles.card}>
      {isPhoto && <Image source={{ uri: photoUrl(gift.photo.id) }} accessibilityLabel={`Photo envoyée par ${name}`} style={styles.photo} />}
      <View style={styles.body}>
        <Txt weight={600} color={colors.petrole}>{name}</Txt>
        {!isPhoto && gift.word.voice && <Voice id={gift.word.id} name={gift.word.name} />}
        {!isPhoto && gift.word.message ? <Txt size={15} line={22}>« {gift.word.message} »</Txt> : null}
        {error ? <Txt accessibilityRole="alert" size={14} color={colors.erreur}>{error}</Txt> : null}
        <View style={styles.buttons}>
          <Press label={sure ? `Oui, enlever ${what}` : `Enlever ${what}`} disabled={busy} onPress={() => (sure ? void run(onRemove) : setSure(true))} style={[styles.button, styles.outlined, sure && { backgroundColor: colors.sortie }]}>
            <Txt size={15} weight={600} color={sure ? colors.blanc : colors.sortie}>{sure ? 'Oui, enlever' : 'Enlever'}</Txt>
          </Press>
          {approved ? (
            <View style={styles.button}><Icon name="check" size={20} color={colors.vert} /><Txt size={15} weight={500} color={colors.gris}>Sur le site</Txt></View>
          ) : (
            <Press label={`Garder ${what}`} disabled={busy} onPress={() => void run(onKeep)} style={[styles.button, { backgroundColor: colors.petrole }, busy && { opacity: 0.5 }]}>
              <Icon name="check" size={20} weight={2.2} color={colors.blanc} /><Txt size={15} weight={600} color={colors.blanc}>Garder</Txt>
            </Press>
          )}
        </View>
      </View>
    </View>
  );
}

function Voice({ id, name }: { id: string; name: string }) {
  const { playing, toggle } = useSound({ uri: wordUrl(id) });
  return (
    <Press label={playing ? 'Arrêter' : `Écouter le mot de ${name}`} onPress={toggle} style={styles.voice}>
      <Icon name={playing ? 'pause' : 'speaker'} size={24} />
      <Txt size={15} weight={500} color={colors.petrole}>{playing ? 'Arrêter' : 'Écouter'}</Txt>
    </Press>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 14, borderRadius: 20, overflow: 'hidden', backgroundColor: colors.blanc },
  photo: { width: '100%', aspectRatio: 4 / 3, backgroundColor: colors.sable },
  body: { gap: 10, padding: 16 },
  voice: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 52, borderRadius: 26, backgroundColor: colors.sable },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 2 },
  button: { flex: 1, flexDirection: 'row', gap: 6, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  outlined: { borderWidth: 1.5, borderColor: colors.sortie },
});
