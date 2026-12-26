import { StyleSheet } from 'react-native';

import { colors, layout, spacing } from '@/theme';

export const serviceList = StyleSheet.create({
  group: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing.md,
    minHeight: layout.rowTouch,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  words: { flex: 1, minWidth: 0 },
  selected: { backgroundColor: colors.actionSoft },
});
