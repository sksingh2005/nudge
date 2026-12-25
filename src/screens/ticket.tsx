import type { Href } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Art, type Picture } from '@/components/art';
import { CompanionStrip } from '@/components/companion-strip';
import { PressLink } from '@/components/press-link';
import { Screen } from '@/components/screen';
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
      <Tiles />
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
      <ScrollView
        style={styles.choices}
        contentContainerStyle={styles.choicesContent}
        alwaysBounceVertical={false}
        nestedScrollEnabled>
        <AppText variant="title" accessibilityRole="header">
          {t.whichTicket}
        </AppText>
        <Tiles />
      </ScrollView>
      <PressLink href="/" dismissTo label={t.close} style={styles.close}>
        <AppText variant="control">{t.close}</AppText>
      </PressLink>
    </View>
  );
}

function Tiles() {
  const t = useStrings();
  return (
    <View style={styles.tiles}>
      <Tile href="/practice/bus" picture="bus" title={t.bus} label={t.busTicket} />
      <Tile href="/practice/train" picture="train" title={t.train} label={t.trainTicket} />
    </View>
  );
}

function Tile({
  href,
  picture,
  title,
  label,
}: {
  href: Href;
  picture: Picture;
  title: string;
  label: string;
}) {
  return (
    // The practice takes the sheet's place, so going back from it leads to Home.
    <PressLink haptic replace={!isWeb} href={href} label={label} style={styles.tile}>
      <Art picture={picture} size={112} />
      <AppText variant="lead">{title}</AppText>
    </PressLink>
  );
}

const styles = StyleSheet.create({
  sheet: { gap: spacing.lg, paddingTop: spacing.xl, paddingHorizontal: spacing.lg },
  choices: { flexGrow: 0, flexShrink: 1 },
  choicesContent: { gap: spacing.lg },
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
  // The tiles wrap onto two lines when large text needs the room.
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: {
    flexGrow: 1,
    flexBasis: 140,
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
});
