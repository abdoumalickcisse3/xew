import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, ScrollView, type ScrollViewInstance, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AfterPayment } from '@/components/event/AfterPayment';
import { Bubble, Greeting } from '@/components/assistant/Bubble';
import { Dock } from '@/components/assistant/Dock';
import { ErrorText } from '@/components/ui/ErrorText';
import { Answers, type Fact, FactCard, mainOf, type Sheet } from '@/components/assistant/FactCard';
import { Icon } from '@/components/ui/Icon';
import { Logo } from '@/components/ui/Logo';
import { Press } from '@/components/ui/Press';
import { Payment } from '@/components/payment/Payment';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Heading, Txt } from '@/components/ui/Txt';
import { stopVoice } from '@/assistant/voice';
import { type ConversationState, type EventResponse, executeTool, getEvents, type Language, messageOf, reconnectConversation, startConversation } from '@/api';
import { EVENT_TYPES } from '@/event/event-types';
import { LiveVoice, type Phase, type Utterance } from '@/assistant/live-voice';
import { useSession } from '@/auth/session';
import { openSound } from '@/assistant/sound';
import { MicrophoneRefused } from '@/assistant/sound-types';
import { colors } from '@/theme';

const YES: Record<Fact, string> = { date: 'La personne a touché Oui : la date est juste.', place: 'La personne a touché Oui : le lieu est juste.', price: 'La personne a touché Oui : elle accepte le prix.' };
const CHANGE: Record<Fact, string> = { date: 'La personne veut changer la date.', place: 'La personne veut changer le lieu.', price: 'La personne veut changer de formule.' };

function opening(language: Language, resumed: boolean, picked?: string, paid?: boolean) {
  if (paid) return '(Le paiement est bien arrivé et la personne est revenue sur cet écran. Réjouis-toi avec elle, puis suis a_demander.)';
  if (resumed) return '(La personne revient. Reprends là où vous en étiez.)';
  const greet = `Accueille-la en ${language === 'WO' ? 'wolof' : 'français'}`;
  if (!picked) return `(La personne vient d'ouvrir l'application. ${greet}.)`;
  if (picked === 'Sur mesure') return `(La personne vient d'ouvrir l'application et a touché « Sur mesure » : sa fête ne ressemble pas aux autres. ${greet}.)`;
  return `(La personne vient d'ouvrir l'application et a touché « ${picked} ». ${greet} et enregistre ce type de fête.)`;
}

export default function TalkScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language } = useSession();
  const { type, fete } = useLocalSearchParams<{ type?: string; fete?: string }>();
  const choice = EVENT_TYPES.find((t) => t.slug === type)?.name;

  const [phase, setPhase] = useState<Phase>('idle');
  const [utterances, setUtterances] = useState<Utterance[]>([]);
  const [saved, setSaved] = useState<Sheet>();
  const [state, setState] = useState<ConversationState>();
  const [fact, setFact] = useState<Fact>();
  const [error, setError] = useState('');
  const [writing, setWriting] = useState(false);
  const voice = useRef<LiveVoice>(undefined);
  const known = useRef<ConversationState>(undefined);
  const level = useRef(new Animated.Value(0));
  const scroll = useRef<ScrollViewInstance>(null);

  // Quitter l'écran raccroche toujours.
  useEffect(() => () => voice.current?.stop(), []);
  // Une fête déjà commencée montre tout de suite ce qu'on en sait. Le serveur, lui, la relit de toute façon.
  const keep = useCallback((e: EventResponse) => setSaved({ id: e.id, details: e.details, missing: e.missing, priceXof: e.priceXof ?? 0, acceptedXof: e.acceptedXof, paidXof: e.paidXof, photos: e.photos }), []);
  const refresh = useCallback(() => {
    const id = known.current?.event?.id ?? fete;
    if (!id) return;
    getEvents().then((all) => {
      const e = all.find((x) => x.id === id);
      if (e) keep(e);
    }, (e: unknown) => setError(messageOf(e)));
  }, [fete, keep]);

  const sheet = state?.event ?? saved;
  const main = mainOf(sheet);
  const live = phase !== 'idle';
  useEffect(() => { if (!live) refresh(); }, [live, refresh]);
  // Le paiement se fait hors de l'application : ce que le serveur vient de dire passe avant la conversation.
  const money = saved?.id === sheet?.id && saved?.paidXof ? saved : sheet;

  const learn = (next: ConversationState) => {
    const before = mainOf(known.current?.event ?? saved);
    const now = mainOf(next.event);
    if (next.accepted) setFact(undefined);
    else if (next.quotedPriceXof) setFact('price');
    else if (now?.place && now.place !== before?.place) setFact('place');
    else if (now?.date && now.date !== before?.date) setFact('date');
    known.current = next;
    setState(next);
    // Une fois la fête payée, l'écran suit la fiche gardée : ce qui se dit à la voix doit y arriver aussi.
    if (next.event?.paidXof) setSaved(next.event);
  };

  const begin = async (picked = choice, microphone = true) => {
    if (live) return;
    stopVoice();
    setError('');
    const mine: LiveVoice = new LiveVoice({
      openSound,
      onPhase: (p) => voice.current === mine && setPhase(p),
      onLevel: (l) => Animated.timing(level.current, { toValue: Math.min(1, l * 3), duration: 100, useNativeDriver: true }).start(),
      onUtterances: setUtterances,
      onTool: async ({ name, args }) => {
        const { response, state: next } = await executeTool(known.current!.id, name, args);
        learn(next);
        if (next.ended) mine.finish();
        return response;
      },
      reconnect: () => reconnectConversation(known.current!.id),
      onLost: () => setError('La connexion s’est coupée. Ta fête est gardée : appuie pour reprendre.'),
    });
    voice.current = mine;
    const resumed = known.current && !known.current.ended ? known.current.id : undefined;
    try {
      await mine.start(async () => {
        const c = resumed ? await reconnectConversation(resumed) : await startConversation(known.current?.event?.id ?? fete);
        known.current = c.state;
        setState(c.state);
        return c;
      }, opening(language, Boolean(resumed || fete), picked, Boolean(money?.paidXof)), microphone);
    } catch (e) {
      mine.stop();
      setError(e instanceof MicrophoneRefused ? 'Autorise le micro pour parler avec Xew, ou appuie sur le clavier.' : messageOf(e));
    }
  };

  // L'argent vient d'arriver : l'agent reprend la parole lui-même, comme quelqu'un qui attendait au bout du fil.
  const waiting = useRef(false);
  useEffect(() => {
    if (money?.paidXof && waiting.current) void begin();
    waiting.current = Boolean(money?.acceptedXof && !money.paidXof);
  });

  const answer = (text: string) => {
    setFact(undefined);
    voice.current?.say(`(${text})`);
  };
  const openKeyboard = () => {
    setWriting(!writing);
    if (!writing && !live) void begin(choice, false);
  };

  const agent = utterances.findLast((u) => u.who === 'agent');
  const person = utterances.findLast((u) => u.who === 'person');
  const shown = [person, agent].filter((u) => u !== undefined).sort((a, b) => a.id - b.id);
  const steps = [['Type', sheet?.details.type], ['Date', main?.date], ['Lieu', main?.place], ['Style', money?.details.style], ['Photos', money?.photos.length]] as const;

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <Press label="Retour" onPress={() => (router.canGoBack() ? router.back() : router.replace('/accueil'))} style={styles.back}><Icon name="back" size={26} weight={2.2} /></Press>
        <Logo size={40} />
        <View>
          <Heading size={20} line={24}>Xew IA</Heading>
          <View style={styles.speaks}><View style={styles.dot} /><Txt size={12} color={colors.gris}>Parle wolof et français</Txt></View>
        </View>
      </View>

      <ScrollView
        ref={scroll} style={{ flex: 1 }} contentContainerStyle={styles.exchange} keyboardShouldPersistTaps="handled"
        // Sur un petit téléphone, la dernière bulle et ses boutons restent visibles.
        onContentSizeChange={() => live && scroll.current?.scrollToEnd()} onLayout={() => live && scroll.current?.scrollToEnd()}
      >
        {!live && !utterances.length && !fete && <Greeting language={language} />}
        {shown.map((u) => <Bubble key={u.id} utterance={u} onReplay={() => voice.current?.replay(u)} />)}
        {!sheet?.details.type && !fete && (
          <View style={styles.choices}>
            {EVENT_TYPES.map((t) => (
              <Press key={t.slug} label={t.name} accessibilityState={{ selected: choice === t.name }} onPress={() => (live ? answer(`La personne a touché « ${t.name} ».`) : begin(t.name))} style={styles.choice}>
                <View style={[styles.choiceIcon, choice === t.name && { backgroundColor: colors.abricot }]}><Icon name={t.icon} /></View>
                <Txt size={15} weight={600} color={colors.petrole} style={{ flexShrink: 1 }}>{t.name}</Txt>
              </Press>
            ))}
          </View>
        )}
        {fact && sheet && <FactCard fact={fact} sheet={sheet} price={state?.quotedPriceXof ?? 0} />}
        {fact && live && <Answers onYes={() => answer(YES[fact])} onChange={() => answer(CHANGE[fact])} />}
        {!live && money?.acceptedXof && !money.paidXof ? <Payment sheet={money} onReturn={refresh} /> : null}
        {money?.paidXof ? <AfterPayment sheet={money} language={language} onChange={keep} talking={live || utterances.length > 0} tell={(what) => live && voice.current?.say(`(${what})`)} /> : null}
        {!live && state?.ended && !money?.paidXof ? <PrimaryButton icon="cal" onPress={() => router.dismissTo('/evenements')} style={{ backgroundColor: colors.petrole }}>Voir mes événements</PrimaryButton> : null}
      </ScrollView>

      {!live && !utterances.length && !money?.paidXof && (
        <View style={styles.trial}><Txt size={13} line={18}>Pendant les essais, utilise de faux noms : Google peut réutiliser ce qui est dit.</Txt></View>
      )}
      {error ? <View style={{ paddingHorizontal: 20 }}><ErrorText>{error}</ErrorText></View> : null}

      <View style={styles.steps}>
        <Txt accessibilityRole="header" size={11} line={14} weight={600} color={colors.abricot} style={styles.stepsTitle}>Ton invitation se prépare</Txt>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          {steps.map(([name, done]) => (
            <View key={name} accessible accessibilityLabel={`${name} : ${done ? 'fait' : 'à faire'}`} style={{ flex: 1 }}>
              <View style={[styles.step, Boolean(done) && { backgroundColor: colors.abricot }]} />
              <Txt size={11} line={14} weight={500} color={done ? colors.petrole : colors.grisClair}>{name}</Txt>
            </View>
          ))}
        </View>
      </View>

      <Dock phase={phase} level={level} writing={writing} onMicrophone={() => (live ? voice.current?.stop() : void begin())} onKeyboard={openKeyboard} onWrite={(text) => voice.current?.type(text)} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, width: '100%', maxWidth: 430, alignSelf: 'center', backgroundColor: colors.lin },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20 },
  back: { width: 44, height: 44, marginLeft: -10, marginRight: -7, alignItems: 'center', justifyContent: 'center' },
  speaks: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.vert },
  exchange: { gap: 12, paddingVertical: 20, paddingHorizontal: 20 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 10, marginTop: 4 },
  choice: { flexBasis: '48%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 10, height: 74, paddingHorizontal: 12, borderRadius: 20, backgroundColor: colors.blanc },
  choiceIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.lin, alignItems: 'center', justifyContent: 'center' },
  trial: { marginHorizontal: 20, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 16, backgroundColor: colors.sable },
  steps: { paddingTop: 16, paddingBottom: 20, paddingHorizontal: 20 },
  stepsTitle: { letterSpacing: 1.1, textTransform: 'uppercase' },
  step: { height: 6, marginBottom: 6, borderRadius: 3, backgroundColor: colors.sable },
});
