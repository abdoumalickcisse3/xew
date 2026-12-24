import { type Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { addPhoto, messageOf, photoUrl, removePhoto } from '@/api';
import { usePhotoSender } from '@/hooks/usePhotoSender';
import { colors } from '@/theme';
import type { StepProps } from './AfterPayment';
import { Prompt } from '@/components/assistant/Bubble';
import { ErrorText } from '@/components/ui/ErrorText';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Press } from '@/components/ui/Press';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Txt } from '@/components/ui/Txt';

/** La même limite que le serveur. */
const MAX = 40;

/** Écran « Photos » du prototype. Une photo touchée propose de l'enlever. */
export function PhotosStep({ sheet, language, talking, onChange, tell, onPlace, onStyle }: StepProps & { onPlace: () => void; onStyle: () => void }) {
  const router = useRouter();
  const [chosen, setChosen] = useState<string>();
  const { waiting, error, setError, pick, shoot } = usePhotoSender({
    room: MAX - sheet.photos.length,
    send: async (photo) => onChange(await addPhoto(sheet.id, photo)),
    onDone: (arrived) => tell(`Photos arrivées : ${arrived}.`),
  });
  const remove = async (id: string) => {
    setError('');
    try {
      onChange(await removePhoto(sheet.id, id));
    } catch (e) {
      setError(messageOf(e));
    }
  };

  const busy = waiting.length > 0;
  const full = sheet.photos.length >= MAX;
  return (
    <View style={{ gap: 14 }}>
      {!talking && <Prompt clip="photos" language={language} wolof="Léegi yónnee ma ay photos yu rafet, ngir invitation bi." french="Maintenant, envoie-moi quelques jolies photos (couple, affiche, lieu)." />}
      <View style={styles.grid}>
        {sheet.photos.map((id, i) => (chosen === id ? (
          <Press key={id} label={`Enlever la photo ${i + 1}`} disabled={busy} onPress={() => void remove(id)} style={[styles.photo, styles.remove]}>
            <Icon name="close" size={30} weight={2.4} color={colors.blanc} /><Txt size={14} weight={600} color={colors.blanc}>Enlever</Txt>
          </Press>
        ) : (
          <Press key={id} label={`Photo ${i + 1}`} onPress={() => setChosen(id)} style={styles.photo}>
            <Image source={{ uri: photoUrl(id, true) }} style={styles.image} />
            <View style={styles.done}><Icon name="check" size={14} weight={3} color={colors.blanc} /></View>
          </Press>
        )))}
        {waiting.map((uri, i) => (
          <View key={`${uri}${i}`} accessible accessibilityLabel="Photo en cours d’envoi" style={styles.photo}>
            <Image source={{ uri }} style={[styles.image, { opacity: 0.45 }]} />
            {i === 0 && <ActivityIndicator color={colors.petrole} style={StyleSheet.absoluteFill} />}
          </View>
        ))}
        <Source icon="image" name="Galerie" disabled={busy || full} onPress={pick} />
        <Source icon="plus" name="Photo" disabled={busy || full} onPress={shoot} />
      </View>
      {error ? <ErrorText>{error}</ErrorText> : null}
      <PrimaryButton icon="sparkle" disabled={busy} onPress={() => router.push(`/generation?fete=${sheet.id}` as Href)}>Créer mon invitation</PrimaryButton>
      <View style={styles.back}>
        <Press label="Changer le lieu" disabled={busy} onPress={onPlace} style={styles.link}><Txt size={14} weight={500} color={colors.petrole}>Changer le lieu</Txt></Press>
        <Press label="Changer le modèle" disabled={busy} onPress={onStyle} style={styles.link}><Txt size={14} weight={500} color={colors.petrole}>Changer le modèle</Txt></Press>
      </View>
    </View>
  );
}

const Source = ({ icon, name, disabled, onPress }: { icon: IconName; name: string; disabled: boolean; onPress: () => void }) => (
  <Press label={name} disabled={disabled} onPress={onPress} style={[styles.source, disabled && { opacity: 0.5 }]}>
    <Icon name={icon} /><Txt size={14} weight={500} color={colors.petrole}>{name}</Txt>
  </Press>
);

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photo: { width: 110, height: 110, borderRadius: 16, overflow: 'hidden', backgroundColor: colors.sable },
  image: { width: '100%', height: '100%' },
  done: { position: 'absolute', top: 8, right: 8, width: 22, height: 22, borderRadius: 11, backgroundColor: colors.vert, alignItems: 'center', justifyContent: 'center' },
  remove: { gap: 4, backgroundColor: colors.sortie, alignItems: 'center', justifyContent: 'center' },
  source: { width: 110, height: 52, flexDirection: 'row', gap: 8, borderRadius: 16, borderWidth: 1.5, borderColor: colors.sable, backgroundColor: colors.blanc, alignItems: 'center', justifyContent: 'center' },
  back: { flexDirection: 'row' },
  link: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' },
});
