import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { mapLessons } from '@/recipe/maps';
import { words as t } from '@/recipe/pay-home';
import { colors, layout, radius, spacing, type } from '@/theme';
import { NearbyMap } from './nearby-map';
import { useArrive, usePractice, usePracticeNav } from './provider';
import { MapView, market, park, station } from './steps/map-view';

const places = { here: park, market, station };
const lessons = {
  plain: {
    icon: { ios: 'mappin', android: 'location_on', web: 'location_on' },
    color: colors.pay,
    background: colors.paySoft,
    title: t('जगह भेजें', 'जागा पाठवा', 'Send a pin'),
    detail: t('मीना को गुलाब पार्क का पता भेजें', 'मीनाला गुलाब उद्यानाचा पत्ता पाठवा', 'Send Meena the park location'),
  },
  live: {
    icon: { ios: 'location.fill', android: 'near_me', web: 'near_me' },
    color: colors.action,
    background: colors.voiceHint,
    detail: t(
      '15 मिनट के लिए शेयर करें और रोकें',
      '15 मिनिटांसाठी शेअर करा आणि थांबवा',
      'Share for 15 minutes and stop early',
    ),
  },
  route: {
    icon: { ios: 'arrow.triangle.turn.up.right.diamond.fill', android: 'directions', web: 'directions' },
    color: colors.shopAction,
    background: colors.shopAccent,
    detail: t(
      'स्टेशन तक सबसे छोटा रास्ता खोजें',
      'स्टेशनपर्यंत सर्वात छोटा मार्ग शोधा',
      'Find the shortest route to the station',
    ),
  },
} as const;

export function MapsHome() {
  useArrive('goal');
  const { attempt, language: l, dispatch, start, support, changeSupport, checkout } = usePractice();
  const { open } = usePracticeNav();
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const search = t('यहाँ खोजें', 'इथे शोधा', 'Search here')[l];
  const matches = Object.entries(places).filter(([, name]) =>
    Object.values(name).some((text) => text.toLowerCase().includes(query.trim().toLowerCase())),
  );

  function closeSearch() {
    Keyboard.dismiss();
    setSearching(false);
    setQuery('');
  }

  function begin(variation: keyof typeof lessons, place?: string) {
    if (!checkout.loaded) return;
    closeSearch();
    const lesson = attempt.base.variations.find((item) => item.id === variation);
    const first = (lesson?.steps ?? attempt.base.steps)[0];
    dispatch({ type: 'startNext', variation, support });
    if (place && first.kind === 'choose') dispatch({ type: 'choose', field: first.field, value: place });
    start();
    open(first.id);
  }

  function pick(id: string) {
    if (id === 'here') begin('plain');
    else begin('route', id);
  }

  const guide = support === 3 ? t('साथ में करें', 'सोबत करूया', 'Guide me') : t('खुद करूँगा', 'स्वतः करेन', 'Try alone');
  return (
    <View style={s.page}>
      <View style={s.map}>
        <MapView overview l={l} mode="walk" selected="station" onPick={pick} />
        {!searching && (
          <View style={s.locate}>
            <NearbyMap language={l} />
          </View>
        )}
        <View style={s.top}>
          <View style={s.search}>
            <SymbolView
              aria-hidden
              name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
              size={25}
              tintColor={colors.ink}
            />
            <TextInput
              style={s.input}
              accessibilityLabel={search}
              placeholder={search}
              placeholderTextColor={colors.muted}
              autoCorrect={false}
              value={query}
              onFocus={() => setSearching(true)}
              onChangeText={setQuery}
              onSubmitEditing={() => {
                if (matches.length === 1) pick(matches[0][0]);
              }}
            />
            {searching ? (
              <Press style={s.close} label={t('बंद करें', 'बंद करा', 'Close')[l]} onPress={closeSearch}>
                <AppText variant="title">×</AppText>
              </Press>
            ) : (
              <SymbolView
                aria-hidden
                name={{ ios: 'map.fill', android: 'map', web: 'map' }}
                size={24}
                tintColor={colors.pay}
              />
            )}
          </View>
          {searching && (
            <ScrollView keyboardShouldPersistTaps="handled" style={s.results}>
              {matches.map(([key, name]) => (
                <Press key={key} label={name[l]} style={s.result} onPress={() => pick(key)}>
                  <AppText variant="control">{name[l]}</AppText>
                </Press>
              ))}
              {!matches.length && (
                <AppText style={s.result}>{t('जगह नहीं मिली', 'जागा सापडली नाही', 'No places found')[l]}</AppText>
              )}
            </ScrollView>
          )}
        </View>
      </View>
      {!searching && (
        <View style={s.sheet}>
          <ScrollView contentContainerStyle={s.content}>
            <View style={s.head}>
              <AppText accessibilityRole="header" variant="lead" style={s.flex}>
                {t('क्या सीखना है?', 'काय शिकायचं?', 'What would you like to practise?')[l]}
              </AppText>
              <Press label={guide[l]} style={s.guide} onPress={() => changeSupport(support === 3 ? 1 : 3)}>
                <AppText variant="small" style={s.link}>
                  {guide[l]}
                </AppText>
              </Press>
            </View>
            {mapLessons.map(({ id, label }) => {
              const item = lessons[id];
              const title = id === 'plain' ? lessons.plain.title[l] : label[l];
              return (
                <Press
                  key={id}
                  testID={'maps-' + id}
                  disabled={!checkout.loaded}
                  label={title + '. ' + item.detail[l]}
                  style={s.row}
                  onPress={() => begin(id)}
                >
                  <View style={[s.icon, { backgroundColor: item.background }]}>
                    <SymbolView aria-hidden name={item.icon} size={25} tintColor={item.color} />
                  </View>
                  <View style={s.flex}>
                    <AppText variant="control">{title}</AppText>
                    <AppText variant="small">{item.detail[l]}</AppText>
                  </View>
                  <SymbolView
                    aria-hidden
                    name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                    size={22}
                    tintColor={colors.muted}
                  />
                </Press>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.card },
  map: { flex: 1, minHeight: 130 },
  flex: { flex: 1 },
  locate: { position: 'absolute', bottom: 40, right: spacing.lg },
  top: { position: 'absolute', top: spacing.md, left: spacing.md, right: spacing.md, maxHeight: '93%' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.full,
    paddingHorizontal: spacing.lg,
    minHeight: 56,
    boxShadow: '0 2px 9px #15334930',
  },
  input: { ...type.body, flex: 1, minWidth: 0, minHeight: layout.touch },
  close: { width: layout.touch, minHeight: layout.touch, alignItems: 'center', justifyContent: 'center' },
  results: { backgroundColor: colors.card, borderRadius: radius.tile, marginTop: spacing.xs },
  result: { minHeight: layout.touch, padding: spacing.md, justifyContent: 'center' },
  sheet: {
    maxHeight: '56%',
    marginTop: -24,
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    boxShadow: '0 -2px 12px #102f4920',
    overflow: 'hidden',
  },
  content: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  guide: { minHeight: layout.touch, justifyContent: 'center' },
  link: { color: colors.pay },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: layout.rowTouch,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.actionSoft,
  },
  icon: { width: 46, height: 46, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
});
