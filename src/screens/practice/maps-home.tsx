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
    detail: t(
      'मीना को गुलाब पार्क का पता भेजें',
      'मीनाला गुलाब उद्यानाचा पत्ता पाठवा',
      'Send Meena the park location',
    ),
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
  const [parkOpen, setParkOpen] = useState(false);
  const nearby = t('आसपास', 'जवळपास', 'Nearby')[l];
  const share = t('शेयर करें', 'शेअर करा', 'Share')[l];
  const [profile, setProfile] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const sharing = t('लोकेशन शेयरिंग', 'लोकेशन शेअरिंग', 'Location sharing')[l];
  const account = t('प्रोफ़ाइल', 'प्रोफाइल', 'Profile')[l];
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
    setProfile(false);
    setParkOpen(false);
    const steps = lesson?.steps ?? attempt.base.steps;
    open(place === 'here' ? steps[1].id : first.id);
  }

  function pick(id: string) {
    closeSearch();
    setProfile(false);
    if (id === 'here') setParkOpen(true);
    else begin('route', id);
  }

  const guide =
    support === 3 ? t('साथ में करें', 'सोबत करूया', 'Guide me') : t('खुद करूँगा', 'स्वतः करेन', 'Try alone');
  return (
    <View style={s.page}>
      <View style={s.map}>
        <MapView overview l={l} onPick={pick} />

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
              onFocus={() => {
                setProfile(false);
                setSearching(true);
              }}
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
              <Press
                label={account}
                testID="maps-profile"
                onPress={() => setProfile(!profile)}
                style={s.account}
              >
                <View style={s.face}>
                  <SymbolView
                    aria-hidden
                    name={{ ios: 'person.fill', android: 'person', web: 'person' }}
                    size={24}
                    tintColor={colors.card}
                  />
                </View>
              </Press>
            )}
          </View>
          {profile && (
            <View style={s.panel}>
              <View style={s.head}>
                <AppText variant="lead" style={s.flex}>
                  {account}
                </AppText>
                <Press
                  label={t('बंद करें', 'बंद करा', 'Close')[l]}
                  style={s.close}
                  onPress={() => setProfile(false)}
                >
                  <AppText variant="title">×</AppText>
                </Press>
              </View>
              <Press
                testID="maps-share-menu"
                label={sharing}
                style={s.row}
                onPress={() => begin('live', 'here')}
              >
                <SymbolView
                  aria-hidden
                  name={{ ios: 'location.fill', android: 'share_location', web: 'share_location' }}
                  size={24}
                  tintColor={colors.action}
                />
                <AppText variant="control">{sharing}</AppText>
              </Press>
              <NearbyMap language={l} />
            </View>
          )}
          {searching && (
            <ScrollView keyboardShouldPersistTaps="handled" style={s.results}>
              {matches.map(([key, name]) => (
                <Press key={key} label={name[l]} style={s.result} onPress={() => pick(key)}>
                  <AppText variant="control">{name[l]}</AppText>
                </Press>
              ))}
              {!matches.length && (
                <AppText style={s.result}>
                  {t('जगह नहीं मिली', 'जागा सापडली नाही', 'No places found')[l]}
                </AppText>
              )}
            </ScrollView>
          )}
        </View>
      </View>
      {!searching && (
        <View style={s.sheet}>
          <ScrollView contentContainerStyle={s.content}>
            <View style={s.grip} />
            {parkOpen ? (
              <>
                <View style={s.head}>
                  <AppText variant="title" style={s.flex}>
                    {park[l]}
                  </AppText>
                  <Press
                    style={s.close}
                    label={t('बंद करें', 'बंद करा', 'Close')[l]}
                    onPress={() => setParkOpen(false)}
                  >
                    <AppText variant="title">×</AppText>
                  </Press>
                </View>
                <AppText variant="small">
                  {t('पार्क · आप यहाँ हैं', 'उद्यान · तुम्ही इथे आहात', 'Park · You are here')[l]}
                </AppText>
                <Press
                  testID="park-share"
                  label={share}
                  style={s.share}
                  onPress={() => begin('plain', 'here')}
                >
                  <SymbolView
                    aria-hidden
                    name={{ ios: 'square.and.arrow.up', android: 'share', web: 'share' }}
                    size={21}
                    tintColor={colors.card}
                  />
                  <AppText variant="control" style={{ color: colors.card }}>
                    {share}
                  </AppText>
                </Press>
              </>
            ) : (
              <>
                <View style={s.head}>
                  <Press
                    label={nearby}
                    style={[s.head, s.flex, s.guide]}
                    accessibilityState={{ expanded }}
                    onPress={() => setExpanded(!expanded)}
                  >
                    <AppText variant="lead">{nearby}</AppText>
                    <SymbolView
                      aria-hidden
                      name={
                        expanded
                          ? { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }
                          : { ios: 'chevron.up', android: 'expand_less', web: 'expand_less' }
                      }
                      size={22}
                      tintColor={colors.muted}
                    />
                  </Press>
                  <Press
                    label={guide[l]}
                    style={s.guide}
                    onPress={() => changeSupport(support === 3 ? 1 : 3)}
                  >
                    <AppText variant="small" style={s.link}>
                      {guide[l]}
                    </AppText>
                  </Press>
                </View>
                <View style={!expanded && s.actions}>
                  {mapLessons.map(({ id, label }) => {
                    const item = lessons[id];
                    const title = id === 'plain' ? lessons.plain.title[l] : label[l];
                    return (
                      <Press
                        key={id}
                        testID={'maps-' + id}
                        disabled={!checkout.loaded}
                        label={title + '. ' + item.detail[l]}
                        style={expanded ? s.row : s.shortcut}
                        onPress={() => begin(id)}
                      >
                        <View style={[s.icon, { backgroundColor: item.background }]}>
                          <SymbolView aria-hidden name={item.icon} size={25} tintColor={item.color} />
                        </View>
                        <View style={expanded && s.flex}>
                          <AppText
                            variant={expanded ? 'control' : 'small'}
                            style={!expanded && { textAlign: 'center' }}
                          >
                            {title}
                          </AppText>
                          {expanded && <AppText variant="small">{item.detail[l]}</AppText>}
                        </View>
                        {expanded && (
                          <SymbolView
                            aria-hidden
                            name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                            size={22}
                            tintColor={colors.muted}
                          />
                        )}
                      </Press>
                    );
                  })}
                </View>
              </>
            )}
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
  share: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    alignSelf: 'flex-start',
    marginVertical: spacing.sm,
    backgroundColor: colors.pay,
    paddingHorizontal: spacing.lg,
    minHeight: layout.touch,
    borderRadius: radius.full,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  shortcut: { flex: 1, minWidth: 84, alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.xs },
  grip: { width: 40, height: 4, borderRadius: 4, backgroundColor: colors.line, alignSelf: 'center' },
  account: {
    minHeight: layout.touch,
    minWidth: layout.touch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  face: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.shopAction,
  },
  panel: {
    backgroundColor: colors.card,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.tile,
    boxShadow: '0 4px 14px #15334930',
  },

  top: { position: 'absolute', top: spacing.md, left: spacing.md, right: spacing.md, maxHeight: '93%' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.full,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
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
