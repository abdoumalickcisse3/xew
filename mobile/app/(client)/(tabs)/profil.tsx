import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Press } from '@/components/ui/Press';
import { Screen } from '@/components/ui/Screen';
import { Heading, Txt } from '@/components/ui/Txt';
import { useVoice } from '@/assistant/voice';
import { displayPhone } from '@/auth/phone';
import { useSession } from '@/auth/session';
import { colors } from '@/theme';

type RowProps = { icon: IconName; name: string; value?: string; onPress: () => void; selected?: boolean; leaving?: boolean };

const Row = ({ icon, name, value, onPress, selected, leaving }: RowProps) => (
  <Press label={value ? `${name} : ${value}` : name} onPress={onPress} accessibilityState={{ selected }} style={[styles.row, selected && { borderColor: colors.abricot }]}>
    <Icon name={icon} color={leaving ? colors.sortie : colors.petrole} />
    <Txt size={15} weight={500} color={leaving ? colors.sortie : colors.abysse} style={{ flex: 1 }}>{name}</Txt>
    {value && <Txt size={13} color={colors.gris}>{value}</Txt>}
    {!leaving && <View style={value ? { marginLeft: -10 } : undefined}><Icon name="next" size={20} color={colors.gris} /></View>}
  </Press>
);

export default function ProfileScreen() {
  const router = useRouter();
  const { user, language, refresh, signOut } = useSession();
  const help = useVoice('accueil', language);
  // Sans réseau, l'écran garde ce qu'il sait déjà.
  useFocusEffect(useCallback(() => { refresh().catch((e) => console.warn(e)); }, [refresh]));
  const soon = () => router.push('/bientot');
  const national = user && displayPhone(user.phone);
  return (
    <Screen>
      <Heading>Profil</Heading>
      <View style={styles.identity}>
        <View style={styles.avatar}>
          {user?.displayName ? <Txt title size={26} color={colors.petrole}>{user.displayName.charAt(0).toUpperCase()}</Txt> : <Icon name="user" size={28} />}
        </View>
        <View>
          {user?.displayName && <Txt size={18} weight={600} style={{ marginBottom: 3 }}>{user.displayName}</Txt>}
          {user && <Txt size={14} color={colors.gris}>{national === user.phone ? national : `+221 ${national}`}</Txt>}
        </View>
      </View>
      <Row icon="speaker" name="Langue" value={language === 'WO' ? 'Wolof' : 'Français'} onPress={() => router.push('/ma-langue')} />
      <Row icon="lock" name="Mes paiements" onPress={soon} />
      <Row icon="bell" name="Notifications" value="WhatsApp" onPress={soon} />
      <Row icon="mic" name="Aide à la voix" selected={help.playing} onPress={help.toggle} />
      <Row icon="whatsapp" name="Parler à une personne" onPress={soon} />
      <Row icon="close" name="Se déconnecter" leaving onPress={signOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 10, marginBottom: 16 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.sable, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, height: 58, marginTop: 8, paddingLeft: 14, paddingRight: 10, borderRadius: 16, borderWidth: 2, borderColor: colors.blanc, backgroundColor: colors.blanc },
});
