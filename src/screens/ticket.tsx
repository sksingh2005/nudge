import type { Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Art, type Picture } from '@/components/art';
import { CompanionStrip } from '@/components/companion-strip';
import { PressLink } from '@/components/press-link';
import { Screen } from '@/components/screen';
import { colors, radius, spacing } from '@/theme';

export function Ticket() {
  return (
    <Screen title="Ticket book करना" footer={<CompanionStrip />}>
      <AppText variant="title">किसका ticket book करें?</AppText>
      <View style={styles.tiles}>
        <Tile href="/practice/bus" picture="bus" title="Bus" />
        <Tile href="/practice/train" picture="train" title="Train" />
      </View>
    </Screen>
  );
}

function Tile({ href, picture, title }: { href: Href; picture: Picture; title: string }) {
  return (
    <PressLink href={href} label={`${title} का ticket`} style={styles.tile}>
      <Art picture={picture} size={112} />
      <AppText variant="lead">{title}</AppText>
    </PressLink>
  );
}

const styles = StyleSheet.create({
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
