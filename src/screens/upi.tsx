import type { Href } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useWelcome } from '@/audio/use-welcome';
import { AppText } from '@/components/app-text';
import { PointContext } from '@/components/highlight';
import { PressLink } from '@/components/press-link';
import { Screen } from '@/components/screen';
import { useLanguage, useStrings } from '@/i18n/language';
import { useName } from '@/learner';
import { meena, tiles } from '@/recipe/pay-home';
import { upi } from '@/recipe/upi';
import { PayHomeView, PaySearch, type PaySpot } from '@/screens/practice/pay-home-view';
import { SayAgain } from '@/screens/practice/say-again';
import { colors, layout, radius, spacing } from '@/theme';

const lessons: Partial<Record<PaySpot, Href>> = {
  scan: '/practice/upi',
  mobile: '/practice/upi-mobile',
  search: '/practice/upi-mobile',
  address: '/practice/upi-address',
  bank: '/practice/upi-bank',
  balance: '/practice/upi-balance',
};

/** The welcome is long, so it is said once each time the app is opened. */
let welcomed = false;

/** Choosing a lesson looks like opening the payment app itself. Every button here opens one. */
export function Upi() {
  const t = useStrings();
  const language = useLanguage() ?? 'hi';
  const [back, setBack] = useState(welcomed);
  const welcome = useWelcome(back ? 'upiAgain' : 'upi', language, useName());
  useFocusEffect(
    useCallback(
      () => () => {
        welcomed = true;
        setBack(true);
      },
      [],
    ),
  );
  const tap = (spot: PaySpot) => ({ href: lessons[spot]! });
  return (
    <PointContext value={welcome.beat.point}>
      <Screen payment title={t.upi} footer={<Strip {...welcome} />}>
        <PaySearch tap={tap} />
        <PayHomeView
          tap={tap}
          history={false}
          labels={{
            scan: tiles.scan[language],
            mobile: tiles.mobile[language],
            bank: tiles.bank[language],
            address: tiles.address[language],
            balance: tiles.balance[language],
            history: tiles.history[language],
          }}
          banner={{ title: t.whichUpi, detail: t.whichUpiDetail }}
          people={[
            { name: meena[language], tap: tap('mobile') },
            { name: upi.route.to[language], tap: tap('scan') },
          ]}
        />
      </Screen>
    </PointContext>
  );
}

/** What the companion says about this page, and the way to ask for something that is not on it. */
function Strip({ beat, longest, canHear, sayAgain }: ReturnType<typeof useWelcome>) {
  const insets = useSafeAreaInsets();
  const t = useStrings();
  return (
    <View style={[styles.strip, { paddingBottom: insets.bottom + spacing.md }]}>
      <View style={styles.column}>
        <View aria-live="polite">
          {/* Keeps room for the longest beat, so that no button moves between two. */}
          <AppText variant="caption" style={styles.room} aria-hidden importantForAccessibility="no-hide-descendants">
            {longest}
          </AppText>
          <AppText variant="caption" style={styles.over}>
            {beat.text}
          </AppText>
        </View>
        <View style={styles.row}>
          {canHear ? <SayAgain onPress={sayAgain} /> : <View />}
          <PressLink haptic href="/practice/new" label={`${t.askTitle} ${t.askDetail}`} style={styles.ask}>
            <SymbolView name={{ ios: 'mic.fill', android: 'mic', web: 'mic' }} size={26} tintColor={colors.ink} />
            <AppText variant="small" style={styles.askWords}>
              {t.askOther}
            </AppText>
          </PressLink>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    alignItems: 'center',
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.companionSoft,
  },
  column: { width: '100%', maxWidth: layout.maxWidth - 2 * spacing.lg, gap: spacing.xs },
  room: { opacity: 0 },
  over: { position: 'absolute', top: 0, left: 0, right: 0 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  ask: {
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.companion,
  },
  askWords: { color: colors.ink },
});
