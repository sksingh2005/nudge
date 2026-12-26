import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { PressLink } from '@/components/press-link';
import { Screen } from '@/components/screen';
import { homeRoute } from '@/home-route';
import { useStrings } from '@/i18n/language';
import { colors, layout, radius, spacing } from '@/theme';

/** Stands in for a practice app until its recipe exists. */
export function NotReady() {
  const t = useStrings();
  return (
    <Screen title={t.practice}>
      <AppText variant="caption" style={styles.notice}>{t.notReady}</AppText>
      <PressLink href={homeRoute} dismissTo label={t.chooseAnother} style={styles.button}>
        <AppText variant="control" style={styles.label}>
          {t.chooseAnother}
        </AppText>
      </PressLink>
    </Screen>
  );
}

const styles = StyleSheet.create({
  notice: {
    paddingLeft: spacing.md,
    borderLeftWidth: 3,
    borderColor: colors.action,
  },
  button: {
    minHeight: layout.touch,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: radius.control,
    borderCurve: 'continuous',
    backgroundColor: colors.action,
  },
  label: { color: colors.onAction },
});
