import { StyleSheet, View } from 'react-native';
import { BackHeader } from '@/components/ui/BackHeader';
import { Soon } from '@/components/ui/Soon';
import { Screen } from '@/components/ui/Screen';

export default function SoonScreen() {
  return (
    <Screen>
      <BackHeader to="/profil" title="" />
      <View style={styles.middle}><Soon /></View>
    </Screen>
  );
}

const styles = StyleSheet.create({ middle: { flex: 1, justifyContent: 'center', paddingBottom: 60 } });
