import type { Href } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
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
import { PayBanner } from '@/screens/practice/pay-banner';
import { PayHomeView, PaySearch, PayServices, type PaySpot } from '@/screens/practice/pay-home-view';
import { SayAgain } from '@/screens/practice/say-again';
import { payTheme, colors, layout, radius, spacing, type } from '@/theme';

const lessons: Partial<Record<PaySpot, Href>> = {
  history: '/upi-history',
  scan: '/practice/upi',
  mobile: '/practice/upi-mobile',
  search: '/practice/upi-mobile',
  address: '/practice/upi-address',
  bank: '/practice/upi-bank',
  balance: '/practice/upi-balance',
  recharge: '/practice/recharge',
  electricity: '/practice/electricity',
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
      <Screen payment sky title={t.upi} footer={<Strip {...welcome} />}>
        <View style={styles.content}>
          <View style={styles.hero}>
            <PaySearch tap={tap} label={t.upiLessonSearch} />
            <PayBanner />
          </View>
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
            services={<PayServices tap={tap} />}
            peopleTitle={t.upiRecipients}
            people={[
              { name: meena[language], tap: tap('history') },
              { name: upi.route.to[language], tap: tap('scan') },
            ]}
          />
        </View>
      </Screen>
    </PointContext>
  );
}

/** What the companion says about this page, and the way to ask for something that is not on it. */
function Strip({ beat, canHear, sayAgain }: ReturnType<typeof useWelcome>) {
  const insets = useSafeAreaInsets();
  const { height, fontScale } = useWindowDimensions();
  const t = useStrings();
  const captionHeight = Math.min(type.caption.lineHeight * 3 * Math.min(fontScale, layout.pinnedTextScale), height * 0.18);
  return (
    <View style={[styles.strip, { paddingBottom: insets.bottom + spacing.sm }]}>
      <View style={styles.column}>
        <View aria-live="polite">
          <ScrollView key={beat.text} nestedScrollEnabled style={{ maxHeight: captionHeight }}>
            <AppText variant="caption" maxFontSizeMultiplier={layout.pinnedTextScale}>
              {beat.text}
            </AppText>
          </ScrollView>
        </View>
        <View style={styles.row}>
          {canHear && <SayAgain onPress={sayAgain} small={fontScale >= 1.5 || height < 700} />}
          <View style={styles.askButton}>
            <PressLink haptic href="/practice/new" label={t.askOther} style={styles.ask}>
              <SymbolView name={{ ios: 'mic.fill', android: 'mic', web: 'mic' }} size={layout.icon} tintColor={payTheme.link} />
              <AppText variant="control" maxFontSizeMultiplier={layout.pinnedTextScale} style={styles.askWords}>
                {t.askOther}
              </AppText>
            </PressLink>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: payTheme.sky, marginHorizontal: -spacing.lg, paddingTop: spacing.sm },
  content: { gap: spacing.md },
  strip: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderTopWidth: 1,
    borderColor: payTheme.line,
    backgroundColor: payTheme.bar,
  },
  column: { width: '100%', maxWidth: layout.maxWidth - 2 * spacing.lg, gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  askButton: { flexShrink: 1, marginLeft: 'auto' },
  ask: {
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.control,
  },
  askWords: { flexShrink: 1 },
});
