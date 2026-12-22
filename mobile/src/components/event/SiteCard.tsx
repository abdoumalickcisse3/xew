import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { EventResponse } from '@/api';
import { longDate } from '@/lib/dates';
import { firstNames } from '@/event/events';
import palettes from '@/event/styles.json';
import { Press } from '@/components/ui/Press';
import { Txt } from '@/components/ui/Txt';

/** Le site en petit, aux couleurs du modèle choisi. Un appui ouvre le vrai. */
export function SiteCard({ details, onOpen }: { details: EventResponse['details']; onOpen: () => void }) {
  const p = palettes[details.style ?? 'BISMILLAH_OR'];
  const main = details.moments?.find((m) => m.main);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  // Dakar est à UTC+0 toute l'année. L'heure arrive en 17:00 ou 17:00:00.
  const minutes = main?.date ? Math.max(0, Math.floor((Date.parse(`${main.date}T${(main.time ?? '00:00').slice(0, 5)}:00Z`) - now) / 60_000)) : 0;
  const tiles = [['jours', Math.floor(minutes / 1440)], ['heures', Math.floor(minutes / 60) % 24], ['min', minutes % 60]] as const;
  return (
    <Press label="Voir le site en entier" onPress={onOpen} style={[styles.card, { backgroundColor: p.back }]}>
      <View style={[styles.frame, { borderColor: p.frame }]}>
        {details.religion === 'MUSLIM' && <Txt size={11} weight={600} color={p.accent} style={styles.caps}>Bismillah</Txt>}
        <Txt title size={38} line={48} color={p.ink} adjustsFontSizeToFit numberOfLines={details.names?.length ?? 1} style={styles.center}>{firstNames(details.names).join(' &\n')}</Txt>
        {main?.date && <Txt size={12} weight={600} color={p.text} style={[styles.caps, styles.center]}>{longDate(main.date)}</Txt>}
        <View style={[styles.line, { backgroundColor: p.frame }]} />
        {main?.place && <Txt size={14} color={p.text} numberOfLines={2} style={styles.center}>{main.place}</Txt>}
        <View style={styles.tiles}>
          {tiles.map(([name, value]) => (
            <View key={name} style={[styles.tile, { backgroundColor: p.tile }]}>
              <Txt title size={24} color={p.ink}>{value}</Txt><Txt size={11} color={p.faint}>{name}</Txt>
            </View>
          ))}
        </View>
        <View style={[styles.reply, { backgroundColor: p.ink }]}><Txt size={14} weight={600} color={p.onInk}>Je confirme</Txt></View>
        <Txt size={11} color={p.faint}>Fait avec xew</Txt>
      </View>
    </Press>
  );
}

const styles = StyleSheet.create({
  card: { height: 480, padding: 14, borderRadius: 22 },
  frame: { flex: 1, paddingHorizontal: 14, borderWidth: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'space-evenly' },
  caps: { letterSpacing: 1.6, textTransform: 'uppercase' },
  center: { textAlign: 'center' },
  line: { width: 60, height: 1 },
  tiles: { flexDirection: 'row', gap: 10 },
  tile: { width: 70, height: 70, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  reply: { height: 44, paddingHorizontal: 32, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
