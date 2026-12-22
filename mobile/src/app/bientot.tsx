import { StyleSheet, View } from 'react-native';
import { BackHeader } from '@/components/BackHeader';
import { Soon } from '@/components/Soon';
import { Screen } from '@/components/Screen';

export default function SoonScreen() {
  return (
    <Screen>
      <BackHeader to="/profil" title="" />
      <View style={styles.middle}><Soon /></View>
    </Screen>
  );
}

const styles = StyleSheet.create({ middle: { flex: 1, justifyContent: 'center', paddingBottom: 60 } });
