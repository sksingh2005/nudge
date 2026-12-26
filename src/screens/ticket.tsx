import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { CompanionStrip } from '@/components/companion-strip';
import { PressLink } from '@/components/press-link';
import { Screen } from '@/components/screen';
import { serviceList } from '@/components/service-list';
import { TaskRow } from '@/components/task-row';
import { useStrings } from '@/i18n/language';
import { colors, layout, radius, spacing } from '@/theme';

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
    <View style={serviceList.group}>
      {/* On native, practice takes the sheet's place, so going back leads to Home. */}
      <TaskRow href="/practice/bus" replace={!isWeb} picture="bus" title={t.bus} label={t.busTicket} />
      <TaskRow href="/practice/train" replace={!isWeb} picture="train" title={t.train} label={t.trainTicket} />
    </View>
  );
}

const styles = StyleSheet.create({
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
