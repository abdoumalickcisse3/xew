import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { type ConversationState, getMap } from '@/api';
import { longDate } from '@/lib/dates';
import { colors } from '@/theme';
import { Icon } from '@/components/ui/Icon';
import { Press } from '@/components/ui/Press';
import { Txt } from '@/components/ui/Txt';

export type Sheet = NonNullable<ConversationState['event']>;
export type Fact = 'date' | 'place' | 'price';

export const mainOf = (sheet?: Sheet) => sheet?.details.moments?.find((m) => m.main);

const included = ({ details }: Sheet) => {
  const d = details.deliverables ?? [];
  if (d.includes('SITE')) return `Site, vidéo, affiche et PDF${details.memories?.length ? ', avec les souvenirs' : ''}`;
  return [d.includes('VIDEO') && 'Vidéo d’annonce', d.includes('POSTER') && 'Affiche', d.includes('GUEST_PDF') && 'PDF pour les invités'].filter(Boolean).join(' + ');
};

/** La carte dessinée par Geoapify. En attendant, ou sans elle, le plan dessiné du prototype. */
function Map({ sheet }: { sheet: Sheet }) {
  const [picture, setPicture] = useState<string>();
  const { location } = sheet.details;
  const where = location ? `${location.lat},${location.lon}` : mainOf(sheet)?.place;
  useEffect(() => {
    let current = true;
    getMap(sheet.id).then((m) => current && setPicture(m.picture), () => current && setPicture(undefined));
    return () => { current = false; };
  }, [sheet.id, where]);
  if (picture) return <Image source={{ uri: picture }} accessibilityLabel="Carte du lieu" style={styles.map} />;
  return <Drawing />;
}

const Drawing = () => (
  <View style={styles.map}>
    {[20, 40, 60, 80, 100].map((top) => <View key={top} style={[styles.line, { top, left: 0, right: 0, height: 1 }]} />)}
    {[20, 40, 60, 80].map((left) => <View key={left} style={[styles.line, { left: `${left}%`, top: 0, bottom: 0, width: 1 }]} />)}
    <View style={styles.road} />
    <View style={styles.pin}><Icon name="pin" color={colors.blanc} /></View>
  </View>
);

/** Ce que l'agent vient de comprendre, pour que la personne le vérifie d'un coup d'œil. */
export function FactCard({ fact, sheet, price }: { fact: Fact; sheet: Sheet; price: number }) {
  const main = mainOf(sheet);
  if (fact === 'date') {
    return main?.date ? <View style={styles.date}><Icon name="cal" /><Txt weight={600} color={colors.petrole}>{longDate(main.date)}</Txt></View> : null;
  }
  if (fact === 'place') {
    return (
      <View style={styles.place}>
        <Map sheet={sheet} />
        <Txt size={15} weight={600} color={colors.petrole} style={{ marginHorizontal: 4 }}>{main?.place}</Txt>
        {main?.landmark && <Txt size={13} color={colors.gris} style={{ marginTop: 5, marginHorizontal: 4 }}>Repère : {main.landmark}</Txt>}
      </View>
    );
  }
  return <PriceCard sheet={sheet} price={price} />;
}

export const fcfa = (amount: number) => `${amount.toLocaleString('fr-FR')} FCFA`;

export const PriceCard = ({ sheet, price }: { sheet: Sheet; price: number }) => (
  <View style={styles.price}>
    <View style={styles.priceLine}>
      <Txt title size={22} line={31} color={colors.petrole}>Ta formule</Txt>
      <Txt size={18} weight={600} color={colors.abricot}>{fcfa(price)}</Txt>
    </View>
    <Txt size={13} color={colors.gris} style={{ marginTop: 5 }}>{included(sheet)}</Txt>
  </View>
);

export const Answers = ({ onYes, onChange }: { onYes: () => void; onChange: () => void }) => (
  <View style={styles.answers}>
    <Press label="Oui" onPress={onYes} style={[styles.answer, { backgroundColor: colors.abricot }]}>
      <View style={styles.check}><Icon name="check" weight={2.2} color={colors.blanc} /></View>
      <Txt size={17} weight={600} color={colors.blanc}>Oui</Txt>
    </Press>
    <Press label="Changer" onPress={onChange} style={[styles.answer, { borderWidth: 1.5, borderColor: colors.petrole }]}><Txt size={17} weight={600} color={colors.petrole}>Changer</Txt></Press>
  </View>
);

const styles = StyleSheet.create({
  date: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 58, paddingHorizontal: 16, borderRadius: 18, backgroundColor: colors.blanc },
  place: { padding: 12, paddingBottom: 18, borderRadius: 22, backgroundColor: colors.blanc },
  // Les mesures de l'image demandée par le serveur : le nom de Google, en bas, reste visible.
  map: { width: '100%', aspectRatio: 326 / 120, marginBottom: 12, borderRadius: 14, overflow: 'hidden', backgroundColor: '#dce7e4', alignItems: 'center', justifyContent: 'center' },
  line: { position: 'absolute', backgroundColor: '#c5d6d2' },
  road: { position: 'absolute', width: '77%', height: 10, backgroundColor: '#f7f3ea' },
  pin: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.abricot, alignItems: 'center', justifyContent: 'center' },
  price: { paddingVertical: 16, paddingHorizontal: 18, borderRadius: 22, borderWidth: 2.5, borderColor: colors.abricot, backgroundColor: colors.blanc },
  priceLine: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  answers: { flexDirection: 'row', gap: 14 },
  answer: { flex: 1, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  check: { position: 'absolute', left: 20 },
});
