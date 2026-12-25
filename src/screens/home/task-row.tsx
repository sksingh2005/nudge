import type { Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Art, type Picture } from '@/components/art';
import { PressLink } from '@/components/press-link';
import { colors, radius, spacing } from '@/theme';

export function TaskRow({
  href,
  picture,
  title,
  detail,
}: {
  href: Href;
  picture: Picture;
  title: string;
  detail: string;
}) {
  return (
    <PressLink haptic href={href} label={`${title}. ${detail}`} style={styles.row}>
      <Art picture={picture} size={72} />
      <View style={styles.words}>
        <AppText variant="lead">{title}</AppText>
        <AppText style={styles.detail}>{detail}</AppText>
      </View>
    </PressLink>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
  words: { flex: 1 },
  detail: { color: colors.muted },
});
