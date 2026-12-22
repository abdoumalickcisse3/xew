import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { Icon } from '@/components/ui/Icon';
import { Press } from '@/components/ui/Press';
import { Txt } from '@/components/ui/Txt';

const ROWS = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['', '0', 'erase']];

/** De grandes touches, plus faciles que le clavier du téléphone. */
export function Keypad({ onKey, onErase, top = 28 }: { onKey: (digit: string) => void; onErase: () => void; top?: number }) {
  return (
    <View style={[styles.keypad, { marginTop: top }]}>
      {ROWS.map((row) => (
        <View key={row.join()} style={styles.row}>
          {row.map((k) =>
            k === '' ? <View key="vide" style={styles.empty} />
            : k === 'erase' ? <Press key={k} label="Effacer" onPress={onErase} style={styles.key}><Icon name="back" weight={2.2} /></Press>
            : <Press key={k} testID={`touche-${k}`} label={k} onPress={() => onKey(k)} style={styles.key}><Txt size={22} weight={500} color={colors.petrole}>{k}</Txt></Press>)}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  keypad: { gap: 8, marginHorizontal: -4 },
  row: { flexDirection: 'row', gap: 10 },
  key: { flex: 1, height: 50, borderRadius: 14, backgroundColor: colors.blanc, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1 },
});
