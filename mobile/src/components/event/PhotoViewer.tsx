import { useState } from 'react';
import { ActivityIndicator, Image, Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type MemoryPhoto, messageOf, photoUrl } from '@/api';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Press } from '@/components/ui/Press';
import { Txt } from '@/components/ui/Txt';
import { colors } from '@/theme';

type Props = { photos: MemoryPhoto[]; open?: string; onOpen: (id?: string) => void; onRemove: (id: string) => Promise<void> };

/** Une photo de l'album en grand. L'enlever demande un deuxième appui. */
export function PhotoViewer({ photos, open, onOpen, onRemove }: Props) {
  const insets = useSafeAreaInsets();
  const [sure, setSure] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const at = photos.findIndex((p) => p.id === open);
  const photo = photos[at];
  const show = (id?: string) => { setSure(undefined); setError(''); onOpen(id); };
  const remove = async () => {
    if (!photo) return;
    if (sure !== photo.id) return setSure(photo.id);
    setBusy(true);
    try {
      await onRemove(photo.id);
      setSure(undefined);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  const turn = (icon: IconName, label: string, to: number) => (
    <Press label={label} disabled={!photos[to]} onPress={() => show(photos[to]?.id)} style={[styles.round, !photos[to] && { opacity: 0.3 }]}><Icon name={icon} color={colors.lin} /></Press>
  );
  return (
    <Modal visible={Boolean(photo)} animationType="fade" onRequestClose={() => show()} statusBarTranslucent>
      <View style={[styles.screen, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.bar}>
          <Txt color={colors.lin} weight={500} style={{ flex: 1 }}>{at + 1} / {photos.length}</Txt>
          <Press label="Fermer" onPress={() => show()} style={styles.round}><Icon name="close" color={colors.lin} /></Press>
        </View>
        <View style={{ flex: 1 }}>
          <ActivityIndicator color={colors.sable} style={StyleSheet.absoluteFill} />
          {photo && <Image key={photo.id} source={{ uri: photoUrl(photo.id) }} resizeMode="contain" style={StyleSheet.absoluteFill} />}
        </View>
        {error ? <Txt accessibilityRole="alert" size={14} color={colors.abricotClair} style={{ textAlign: 'center' }}>{error}</Txt> : null}
        <View style={styles.bar}>
          {turn('back', 'Photo précédente', at - 1)}
          <Press label={sure ? 'Oui, enlever cette photo' : 'Enlever cette photo'} disabled={busy} onPress={() => void remove()} style={[styles.remove, sure && { backgroundColor: colors.sortie }]}>
            <Txt size={15} weight={500} color={colors.lin}>{sure ? 'Oui, enlever' : 'Enlever'}</Txt>
          </Press>
          {turn('next', 'Photo suivante', at + 1)}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, gap: 12, paddingHorizontal: 16, backgroundColor: colors.abysse },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.petrole, alignItems: 'center', justifyContent: 'center' },
  remove: { height: 48, paddingHorizontal: 28, borderRadius: 24, borderWidth: 1, borderColor: colors.sortie, alignItems: 'center', justifyContent: 'center' },
});
