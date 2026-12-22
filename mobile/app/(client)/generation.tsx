import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Breathing } from '@/components/ui/Breathing';
import { Icon } from '@/components/ui/Icon';
import { LoadError } from '@/components/ui/LoadError';
import { Logo } from '@/components/ui/Logo';
import { Press } from '@/components/ui/Press';
import { Txt } from '@/components/ui/Txt';
import { getPreview, messageOf } from '@/api';
import { imageUrl, isFile, type Piece } from '@/event/preview';
import { colors } from '@/theme';

const ROWS: Partial<Record<Piece | 'LINK', string>> = { SITE: 'Site de l’invitation', STORY: 'Affiche story', PRINT: 'Affiche à imprimer', VIDEO: 'Vidéo d’annonce', GUEST_PDF: 'PDF des invités', LINK: 'Lien WhatsApp' };
type Row = keyof typeof ROWS;
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Écran « Génération » du prototype. Chaque ligne se coche quand le serveur a vraiment fabriqué ce qu'elle annonce. */
export default function GenerationScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { fete } = useLocalSearchParams<{ fete: string }>();
  const [rows, setRows] = useState<Row[]>([]);
  const [done, setDone] = useState(0);
  const [error, setError] = useState<string>();

  const make = useCallback(() => {
    let current = true;
    setError(undefined);
    setDone(0);
    void (async () => {
      try {
        const { token, ready } = await getPreview(fete);
        if (!current) return;
        const version = String(Date.now());
        const all: Row[] = [...ready, ...(ready.includes('SITE') ? (['LINK'] as const) : [])];
        setRows(all);
        for (const [i, row] of all.entries()) {
          // Le temps de lire la ligne, même quand le serveur va très vite.
          const read = pause(450);
          // Charger l'image ici, c'est la voir s'ouvrir d'un coup à l'écran suivant.
          // `false` sur téléphone, une erreur dans un navigateur, quand l'image ne vient pas.
          if (isFile(row) && (await Image.prefetch(imageUrl(token, row, version))) === false) throw new Error('Image introuvable');
          await read;
          if (!current) return;
          setDone(i + 1);
        }
        await pause(500);
        if (current) router.replace(`/apercu?fete=${fete}&v=${version}` as Href);
      } catch (e) {
        if (current) setError(messageOf(e));
      }
    })();
    return () => { current = false; };
  }, [fete, router]);
  useEffect(() => make(), [make]);

  const share = rows.length ? done / rows.length : 0;
  const percent = `${Math.round(share * 100)} %`;
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.content, { paddingTop: insets.top + 90, paddingBottom: insets.bottom + 24 }]}>
        <Breathing on={!error}><Logo size={96} /></Breathing>
        <Txt accessibilityRole="header" title size={26} line={36} color={colors.lin} style={styles.title}>Xew mi ngi lay defar...</Txt>
        <Txt size={15} line={22} color={colors.sable} style={{ textAlign: 'center' }}>Ton invitation se prépare. Ça prend moins d’une minute.</Txt>
        <View accessibilityRole="progressbar" accessibilityLabel={`Avancement : ${percent}`} style={styles.bar}><View style={[styles.filled, { width: `${share * 100}%` }]} /></View>
        <Txt size={13} weight={600} color={colors.abricotClair}>{percent}</Txt>
        <View style={styles.rows}>
          {rows.map((row, i) => (
            <View key={row} accessible accessibilityLabel={`${ROWS[row]} : ${i < done ? 'prêt' : 'en cours'}`} style={styles.row}>
              <View style={[styles.mark, i < done && { backgroundColor: colors.abricot }]}>
                {i < done ? <Icon name="check" size={18} weight={2.6} color={colors.blanc} /> : i === done && !error ? <ActivityIndicator size="small" color={colors.sable} /> : null}
              </View>
              <Txt weight={500} color={i < done ? colors.lin : colors.sable}>{ROWS[row]}</Txt>
            </View>
          ))}
        </View>
        {error ? (
          <View style={{ alignSelf: 'stretch' }}>
            <LoadError message={error} onRetry={make} />
            <Press label="Revenir à ma fête" onPress={() => router.dismissTo(`/creer?fete=${fete}` as Href)} style={styles.back}><Txt size={15} weight={500} color={colors.sable}>Revenir à ma fête</Txt></Press>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.petrole },
  content: { flex: 1, width: '100%', maxWidth: 430, alignSelf: 'center', alignItems: 'center', paddingHorizontal: 40 },
  title: { marginTop: 28, marginBottom: 6, textAlign: 'center' },
  bar: { alignSelf: 'stretch', height: 8, marginTop: 28, marginBottom: 10, borderRadius: 4, overflow: 'hidden', backgroundColor: colors.abysse },
  filled: { height: 8, borderRadius: 4, backgroundColor: colors.abricot },
  rows: { alignSelf: 'stretch', gap: 16, marginTop: 28 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  mark: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.abysse, alignItems: 'center', justifyContent: 'center' },
  back: { height: 48, marginTop: 8, alignItems: 'center', justifyContent: 'center' },
});
