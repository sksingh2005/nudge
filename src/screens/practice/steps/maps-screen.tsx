import { SymbolView } from 'expo-symbols';
import { useEffect, useState, type ReactNode } from 'react';
import { Keyboard, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useStrings } from '@/i18n/language';
import { words as t } from '@/recipe/pay-home';
import type { ChooseStep } from '@/recipe/types';
import { useArrive, usePractice, usePracticeNav } from '@/screens/practice/provider';
import { colors, layout, type } from '@/theme';
import { MapView, market, park, station } from './map-view';

const travelIcons = {
  car: { ios: 'car.fill', android: 'directions_car', web: 'directions_car' },
  walk: { ios: 'figure.walk', android: 'directions_walk', web: 'directions_walk' },
  bus: { ios: 'bus.fill', android: 'directions_bus', web: 'directions_bus' },
} as const;
const places = { here: park, market, station };
const sharing = t('लोकेशन शेयरिंग', 'लोकेशन शेअरिंग', 'Location sharing');
const profile = t('प्रोफ़ाइल', 'प्रोफाइल', 'Profile');
const search = t('यहाँ खोजें', 'इथे शोधा', 'Search here');
const location = t('आपकी जगह', 'तुमची जागा', 'Your location');
const start = t('शुरू करें', 'सुरू करा', 'Start');
const stop = t('बंद करें', 'थांबवा', 'Stop');

function Action({
  label,
  onPress,
  secondary = false,
  icon,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  icon?: string;
  disabled?: boolean;
}) {
  return (
    <Press
      testID="maps-action"
      label={label}
      disabled={disabled}
      onPress={onPress}
      style={[s.action, secondary && s.light, disabled && s.disabled]}
    >
      <AppText variant="control" style={{ color: secondary ? colors.pay : 'white', textAlign: 'center' }}>
        {icon && icon + '  '}
        {label}
      </AppText>
    </Press>
  );
}

function Sheet({ children }: { children: ReactNode }) {
  return (
    <View style={s.sheet}>
      <View style={s.grip} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
        {children}
      </ScrollView>
    </View>
  );
}

export function MapsScreen({ step }: { step: ChooseStep }) {
  const { id, options } = step;
  useArrive(id);
  const { session, dispatch, language: l, wake, activity } = usePractice();
  const { back, goOn, returnTo } = usePracticeNav();
  const strings = useStrings();
  const reduced = useReducedMotion();
  const { fontScale, width } = useWindowDimensions();
  const stacked = fontScale >= 1.4 || width < 335;
  const picked = session.choices[step.field];
  const current = options.find((o) => o.id === picked);
  const [previewMode, setPreviewMode] = useState<string>();
  const mode = options.find((o) => o.id === previewMode) ?? current ?? options[0];
  const [cameraKey, setCameraKey] = useState(0);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [menu, setMenu] = useState<'map' | 'profile' | 'sharing'>('map');
  const [place, setPlace] = useState<string>();
  const [advance, setAdvance] = useState(false);
  const [fraction, setFraction] = useState(0);

  const finished = fraction >= 1;
  const navigating = id === 'navigate' || id === 'turn';
  const live = id === 'liveDot' || id === 'stop';
  const browsing = id === 'pinDot' || id === 'place';
  const travel = id === 'travel';
  const contact = id === 'liveContact' || id === 'pinContact';
  const focus = session.screen === id;
  const selected = place ?? (id === 'place' ? current?.id : id === 'staticPin' ? 'here' : undefined);
  const label = selected && Object.hasOwn(places, selected) ? places[selected as keyof typeof places][l] : '';
  const progress = id === 'stop' ? fraction * 0.35 : id === 'turn' ? (2 + fraction) / 3 : (fraction * 2) / 3;
  function choose(value: string, immediate = false) {
    dispatch({ type: 'choose', field: step.field, value });
    if (immediate) setAdvance(true);
  }
  useEffect(() => {
    if (advance && focus && current) {
      setAdvance(false);
      goOn(id);
    }
  }, [advance, current, focus, id, goOn]);
  useEffect(() => {
    if (!focus || finished || (!navigating && id !== 'stop')) return;
    if (reduced) {
      const delay = setTimeout(() => setFraction(1), 7000);
      return () => clearTimeout(delay);
    }
    const timer = setInterval(() => setFraction((f) => Math.min(1, f + 0.02)), id === 'stop' ? 240 : 120);
    return () => clearInterval(timer);
  }, [focus, finished, navigating, id, reduced]);
  useEffect(() => {
    if (!focus || !navigating || !finished || advance) return;
    const timer = setTimeout(() => {
      dispatch({ type: 'choose', field: step.field, value: options[0].id });
      setAdvance(true);
    }, 600);
    return () => clearTimeout(timer);
  }, [focus, navigating, finished, advance, dispatch, step.field, options]);
  function pick(value: string) {
    Keyboard.dismiss();
    setSearching(false);
    setQuery('');
    setPlace(value);
    if (id === 'place' && value !== 'here') choose(value);

    if (id === 'pinDot' && value === 'here') {
      setPlace(undefined);
      choose(value, true);
    }
  }
  function close() {
    Keyboard.dismiss();
    if (searching) {
      setSearching(false);
      setQuery('');
    } else if (menu !== 'map') setMenu('map');
    else if (place && id === 'pinDot') setPlace(undefined);
    else back();
  }
  const matches = Object.entries(places).filter(([, name]) =>
    Object.values(name).some((n) => n.toLowerCase().includes(query.trim().toLowerCase())),
  );
  const avatar = (
    <Press
      label={profile[l]}
      onPress={() => {
        Keyboard.dismiss();
        setSearching(false);
        setMenu('profile');
      }}
      testID="maps-account"
      style={s.profile}
    >
      <View style={[s.avatar, { width: 38, height: 38 }]}>
        <SymbolView
          aria-hidden
          name={{ ios: 'person.fill', android: 'person', web: 'person' }}
          size={24}
          tintColor={colors.card}
        />
      </View>
    </Press>
  );
  const arrow = (
    <Press label={strings.back} onPress={close} style={s.icon}>
      {process.env.EXPO_OS === 'web' ? <AppText variant="title">←</AppText> : (
        <SymbolView aria-hidden name={{ ios: 'chevron.left', android: 'arrow_back' }} size={layout.icon} tintColor={colors.ink} />
      )}
    </Press>
  );
  const next = () => goOn(id);
  const openSharing = () => (id === 'liveDot' ? choose('here', true) : setMenu('sharing'));
  const nextLabel = step.next?.[l] ?? strings.goOn;
  const choiceList = options.map((o) => (
    <Press
      key={o.id}
      testID={'maps-choice-' + o.id}
      label={o.label[l]}
      selected={picked === o.id}
      onPress={() => choose(o.id)}
      style={[s.row, s.option, picked === o.id && s.light]}
    >
      <View style={[s.avatar, { backgroundColor: o.id === 'group' ? colors.shopAction : colors.action }]}>
        <AppText style={s.white}>
          {contact || id === 'stop' ? o.label[l].slice(0, 1) : picked === o.id ? '✓' : '○'}
        </AppText>
      </View>
      <View style={s.flex}>
        <AppText variant="control">{o.label[l]}</AppText>
        {o.detail && <AppText variant="small">{o.detail[l]}</AppText>}
      </View>
      {picked === o.id && (
        <AppText variant="lead" style={s.blue}>
          ✓
        </AppText>
      )}
    </Press>
  ));
  const heading = (
    <AppText variant="lead" accessibilityRole="header">
      {step.label[l]}
    </AppText>
  );
  return (
    <View style={s.screen} onTouchStart={wake} onPointerDown={wake}>
      <View style={s.map}>
        <MapView
          key={cameraKey}
          l={l}
          onPick={browsing ? pick : undefined}
          selected={travel || navigating ? 'station' : selected}
          mode={travel ? mode.id : navigating ? 'walk' : undefined}
          progress={progress}
        />
        <View style={s.top}>
          {navigating ? (
            <View style={[s.row, s.banner]}>
              <AppText variant="display" style={s.white}>
                {id === 'turn' ? '↑' : '↰'}
              </AppText>
              <View style={s.flex}>
                <AppText variant="title" style={s.white}>
                  {Math.round((id === 'turn' ? 400 : 800) * (1 - fraction))} m
                </AppText>
                <AppText variant="control" style={s.white}>
                  {id === 'turn' ? station[l] : t('बाएँ मुड़ें', 'डावीकडे वळा', 'Turn left')[l]}
                </AppText>
              </View>
            </View>
          ) : travel ? (
            <View style={[s.row, s.card]}>
              {arrow}
              <View style={s.flex}>
                <View style={[s.row, s.endpoint]}>
                  <SymbolView
                    aria-hidden
                    name={{ ios: 'location.circle.fill', android: 'my_location', web: 'my_location' }}
                    size={20}
                    tintColor={colors.pay}
                  />
                  <AppText variant="small" style={s.flex}>
                    {location[l]}
                  </AppText>
                </View>
                <Press label={station[l]} style={[s.row, s.endpoint]} onPress={() => returnTo('place')}>
                  <SymbolView
                    aria-hidden
                    name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }}
                    size={20}
                    tintColor="#b3261e"
                  />
                  <AppText variant="control" style={s.flex}>
                    {station[l]}
                  </AppText>
                </Press>
              </View>
            </View>
          ) : (
            <View style={[s.row, s.card]}>
              {arrow}
              {browsing ? (
                <TextInput
                  accessibilityLabel={search[l]}
                  placeholder={search[l]}
                  placeholderTextColor={colors.muted}
                  autoCorrect={false}
                  style={s.input}
                  value={query}
                  onFocus={() => setSearching(true)}
                  onChangeText={(v) => {
                    activity();
                    setSearching(true);
                    setQuery(v);
                  }}
                  onSubmitEditing={() => {
                    if (matches.length === 1) pick(matches[0][0]);
                  }}
                />
              ) : (
                <AppText variant="control" style={s.flex}>
                  {live ? sharing[l] : step.title[l]}
                </AppText>
              )}
              {live && avatar}
            </View>
          )}
          {searching && (
            <ScrollView style={s.results} keyboardShouldPersistTaps="handled">
              {matches.map(([key, name]) => (
                <Press key={key} label={name[l]} style={s.result} onPress={() => pick(key)}>
                  <AppText variant="control">⌖ {name[l]}</AppText>
                </Press>
              ))}
              {!matches.length && (
                <>
                  <AppText style={s.result}>
                    {t('जगह नहीं मिली', 'जागा सापडली नाही', 'No places found')[l]}
                  </AppText>
                  <Action
                    secondary
                    label={t('खोज हटाएँ', 'शोध पुसा', 'Clear search')[l]}
                    onPress={() => setQuery('')}
                  />
                </>
              )}
            </ScrollView>
          )}
        </View>
      </View>
      {!searching &&
        (menu === 'profile' ? (
          <Sheet>
            <View style={s.row}>
              <AppText variant="lead" style={s.flex}>
                {profile[l]}
              </AppText>
              <Press label={strings.back} style={s.icon} onPress={close}>
                <AppText variant="title">×</AppText>
              </Press>
            </View>
            <Action label={sharing[l]} onPress={openSharing} secondary />
          </Sheet>
        ) : id === 'stop' && menu === 'sharing' ? (
          <Sheet>
            {heading}
            {choiceList}
            {current && <Action label={stop[l]} onPress={next} />}
          </Sheet>
        ) : id === 'stop' ? (
          <Sheet>
            <AppText variant="control">
              {
                t(
                  'मीना के साथ लाइव · 15 मिनट',
                  'मीनासोबत लाइव्ह · 15 मिनिटे',
                  'Sharing live with Meena · 15 min',
                )[l]
              }
            </AppText>
          </Sheet>
        ) : browsing && selected ? (
          <Sheet>
            <AppText variant="title">{label}</AppText>
            <AppText variant="small">
              {selected === 'station'
                ? t('रेलवे स्टेशन · पैदल 1.2 किमी', 'रेल्वे स्टेशन · पायी 1.2 किमी', 'Train station · 1.2 km on foot')[
                    l
                  ]
                : selected === 'market'
                  ? t(
                      'फूल बाज़ार · सीधी दूरी 618 मीटर',
                      'फूल बाजार · सरळ अंतर 618 मीटर',
                      'Flower market · 618 m straight line',
                    )[l]
                  : location[l]}
            </AppText>
            {id === 'place' && selected !== 'here' ? (
              <Press
                testID="map-directions"
                label={nextLabel}
                style={[s.action, s.row, { alignSelf: 'flex-start', flexWrap: 'nowrap' }]}
                onPress={next}
              >
                <SymbolView
                  aria-hidden
                  name={{
                    ios: 'arrow.triangle.turn.up.right.diamond.fill',
                    android: 'directions',
                    web: 'directions',
                  }}
                  size={22}
                  tintColor="white"
                />
                <AppText variant="control" style={s.white}>
                  {nextLabel}
                </AppText>
              </Press>
            ) : (
              <Action
                label={t('मेरी जगह पर लौटें', 'माझ्या जागेवर परत जा', 'Return to my location')[l]}
                onPress={() => {
                  setPlace(undefined);
                  setCameraKey((k) => k + 1);
                }}
              />
            )}
          </Sheet>
        ) : browsing ? (
          <Sheet>
            <AppText variant="lead">{id === 'place' ? step.label[l] : location[l]}</AppText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.modes}>
              {Object.entries(places)
                .filter(([key]) => id === 'place' || key === 'here')
                .map(([key, name]) => (
                  <Press key={key} label={name[l]} onPress={() => pick(key)} style={[s.row, s.chip]}>
                    <SymbolView
                      aria-hidden
                      name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }}
                      tintColor={colors.pay}
                      size={20}
                    />
                    <AppText variant="control" style={s.blue}>
                      {name[l]}
                    </AppText>
                  </Press>
                ))}
            </ScrollView>
          </Sheet>
        ) : id === 'staticPin' ? (
          <Sheet>
            <AppText variant="title">{park[l]}</AppText>
            {options.map((o) => (
              <Press
                key={o.id}
                label={o.label[l] + '. ' + o.detail?.[l]}
                selected={picked === o.id}
                style={[s.row, s.option, picked === o.id && s.light]}
                onPress={() => choose(o.id, true)}
              >
                <AppText variant="title" style={s.blue}>
                  {o.id === 'once' ? '↗' : '◎'}
                </AppText>
                <View style={s.flex}>
                  <AppText variant="control" style={s.blue}>
                    {o.label[l]}
                  </AppText>
                  <AppText variant="small">{o.detail?.[l]}</AppText>
                </View>
                <AppText variant="lead" style={s.blue}>
                  {picked === o.id ? '✓' : '›'}
                </AppText>
              </Press>
            ))}
          </Sheet>
        ) : id === 'updates' ? (
          <Sheet>
            <AppText variant="lead">{sharing[l]}</AppText>
            <AppText variant="small">
              {
                t(
                  'अभी किसी के साथ शेयर नहीं हो रहा है।',
                  'सध्या कोणासोबतही शेअर करत नाही.',
                  'You’re not sharing with anyone.',
                )[l]
              }
            </AppText>
            <Action label={options[0].label[l]} icon="+" onPress={() => choose('live', true)} />
          </Sheet>
        ) : contact || id === 'duration' ? (
          <Sheet>
            {heading}
            {contact && (
              <View style={s.row}>
                <AppText variant="control" style={s.flex}>
                  {id === 'liveContact' ? sharing[l] : park[l]}
                </AppText>
                <Press
                  label={t('बदलें', 'बदला', 'Edit')[l]}
                  style={s.icon}
                  onPress={() => returnTo(id === 'liveContact' ? 'duration' : 'staticPin')}
                >
                  <AppText style={s.blue}>{t('बदलें', 'बदला', 'Edit')[l]}</AppText>
                </Press>
              </View>
            )}
            {id === 'liveContact' && (
              <AppText variant="small">
                {session.choices.duration === 'always'
                  ? t('जब तक बंद न करें', 'बंद करेपर्यंत', 'Until you turn it off')[l]
                  : t('15 मिनट', '15 मिनिटे', '15 min')[l]}
              </AppText>
            )}
            {choiceList}
            <Action label={nextLabel} onPress={next} disabled={!current} />
          </Sheet>
        ) : travel ? (
          <Sheet>
            <View style={!stacked && s.modes}>
              {options.map((o) => (
                <Press
                  key={o.id}
                  testID={'map-mode-' + o.id}
                  label={o.label[l] + ' ' + o.detail?.[l]}
                  style={[stacked ? [s.row, s.option] : s.mode, mode.id === o.id && s.light]}
                  selected={mode.id === o.id}
                  onPress={() => {
                    activity();
                    setPreviewMode(o.id);
                    if (current) choose(o.id);
                  }}
                >
                  <SymbolView
                    aria-hidden
                    name={travelIcons[o.id as keyof typeof travelIcons]}
                    size={23}
                    tintColor={mode.id === o.id ? colors.pay : colors.muted}
                  />
                  <AppText variant="control" style={mode.id === o.id && s.blue}>
                    {o.label[l]}
                  </AppText>
                  <AppText variant="small" style={s.center}>
                    {o.detail?.[l].split(' · ').join(stacked ? ' · ' : '\n')}
                  </AppText>
                </Press>
              ))}
            </View>
            <View style={s.row}>
              <View style={s.flex}>
                <AppText variant="title" style={{ color: colors.action }}>
                  {mode.detail?.[l].split(' · ')[1]}
                </AppText>
                <AppText variant="small">
                  {mode.detail?.[l].split(' · ')[0]} · {station[l]}
                </AppText>
              </View>
              <Action label={start[l]} icon="➤" onPress={() => (current ? next() : choose(mode.id, true))} />
            </View>
          </Sheet>
        ) : navigating ? (
          <Sheet>
            <View style={s.row}>
              <Press label={stop[l]} style={s.icon} onPress={() => returnTo('travel')}>
                <AppText variant="title">×</AppText>
              </Press>
              <View style={s.flex}>
                <AppText variant="control">{station[l]}</AppText>
                <AppText variant="small">
                  {Math.ceil(16 * (1 - progress))} {t('मिनट', 'मिनिटे', 'min')[l]} ·{' '}
                  {Math.round(1200 * (1 - progress))} m
                </AppText>
              </View>
            </View>
          </Sheet>
        ) : null)}
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  flex: { flex: 1 },
  map: { flex: 1, minHeight: 140 },
  chip: { borderRadius: 26, backgroundColor: colors.paySoft, minHeight: layout.touch, paddingHorizontal: 14 },
  modes: { flexDirection: 'row', gap: 4 },
  center: { textAlign: 'center' },
  grip: {
    height: 4,
    width: 40,
    alignSelf: 'center',
    borderRadius: 4,
    backgroundColor: colors.line,
    marginTop: 9,
  },
  profile: {
    minHeight: layout.touch,
    width: layout.touch,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 1,
    borderRadius: 26,
  },
  endpoint: {
    flexWrap: 'nowrap',
    backgroundColor: colors.page,
    paddingHorizontal: 12,
    minHeight: 42,
    borderRadius: 12,
    marginVertical: 2,
  },
  top: { position: 'absolute', top: 9, left: 10, right: 10, maxHeight: '94%' },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  card: {
    backgroundColor: 'white',
    borderRadius: 26,
    paddingRight: 6,
    paddingVertical: 3,
    boxShadow: '0 2px 8px #16242838',
  },
  icon: { width: layout.touch, height: layout.touch, justifyContent: 'center', alignItems: 'center' },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 24,
    backgroundColor: colors.shopAction,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: { ...type.body, flex: 1, minWidth: 0, height: layout.touch },
  results: { marginTop: 4, backgroundColor: 'white', borderRadius: 18 },
  result: { padding: 14, minHeight: 52 },
  sheet: {
    flexShrink: 1,
    maxHeight: '60%',
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    boxShadow: '0 -3px 10px #12284320',
  },
  content: { padding: 12, gap: 8 },
  option: { borderTopWidth: 1, borderColor: colors.line, padding: 12, minHeight: layout.rowTouch },
  action: {
    backgroundColor: colors.pay,
    borderRadius: 30,
    paddingHorizontal: 18,
    paddingVertical: 10,
    minHeight: layout.touch,
    justifyContent: 'center',
    minWidth: 108,
  },
  light: { backgroundColor: colors.paySoft },
  disabled: { backgroundColor: colors.line },
  white: { color: 'white' },
  blue: { color: colors.pay },
  mode: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 18 },
  banner: { backgroundColor: colors.action, borderRadius: 16, padding: 14 },
});
