import { ForwardIcon } from '@/components/forward-label';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { CompanionStrip } from '@/components/companion-strip';
import { PressLink } from '@/components/press-link';
import { Screen } from '@/components/screen';
import { TravelArt } from '@/components/travel-art';
import { useStrings } from '@/i18n/language';
import { colors, layout, lessonColors, radius, spacing } from '@/theme';

const isWeb = process.env.EXPO_OS === 'web';

/** A full page on the web. On Android and iOS, the content of a sheet over Home. */
export function Ticket() {
  return isWeb ? <TicketPage /> : <TicketSheet />;
}

function TicketPage() {
  const t = useStrings();
  return (
    <Screen title={t.ticket} footer={<CompanionStrip />}>
      <AppText variant="title">{t.whichTicket}</AppText>
      <TicketChoices />
    </Screen>
  );
}

/**
 * The sheet takes its height from this content, so nothing here may use flex: 1.
 * With very large text the choices scroll, and the close button stays in view.
 */
function TicketSheet() {
  const t = useStrings();
  const frame = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  // iOS adds the bottom inset below the sheet's content itself.
  const [inside, below] = process.env.EXPO_OS === 'ios' ? [0, insets.bottom] : [insets.bottom, 0];
  const maxHeight = frame.height - insets.top - below - spacing.lg;
  return (
    <View style={[styles.sheet, { maxHeight, paddingBottom: spacing.lg + inside }]}>
      {/* Keep the scroll view out of the native sheet's full-screen scroll layout. */}
      <View collapsable={false}>
        <AppText variant="title" accessibilityRole="header">
          {t.whichTicket}
        </AppText>
      </View>
      <View collapsable={false} style={styles.choices}>
        <ScrollView
          style={styles.choices}
          contentInsetAdjustmentBehavior="never"
          alwaysBounceVertical={false}
          nestedScrollEnabled>
          <TicketChoices />
        </ScrollView>
      </View>
      <PressLink href="/" dismissTo label={t.close} style={styles.close}>
        <AppText variant="control">{t.close}</AppText>
      </PressLink>
    </View>
  );
}

function TicketChoices() {
  const t = useStrings();
  return (
    <View style={styles.routes}>
      {(['bus', 'train'] as const).map(service => {
        const rail = service === 'train';
        const [surface, edge] = rail ? lessonColors.peach : lessonColors.sky;
        return (
          <PressLink key={service} href={`/practice/${service}`} replace={!isWeb} haptic
            label={rail ? t.trainTicket : t.busTicket}
            style={[styles.route, { backgroundColor: surface, borderColor: edge }]}>
            <TravelArt rail={rail} />
            <AppText variant="lead" style={{ flex: 1 }}>{t[service]}</AppText>
            {isWeb ? <AppText variant="title" aria-hidden>→</AppText> : <ForwardIcon />}
          </PressLink>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  routes: { gap: spacing.md },
  route: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, minHeight: layout.lessonArt,
    padding: spacing.md, borderBottomWidth: layout.lessonEdge, borderRadius: radius.tile },
  sheet: { gap: spacing.lg, paddingTop: spacing.xl, paddingHorizontal: spacing.lg, backgroundColor: colors.card },
  choices: { flexGrow: 0, flexShrink: 1 },
  close: {
    minHeight: layout.touch,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.control,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
});
