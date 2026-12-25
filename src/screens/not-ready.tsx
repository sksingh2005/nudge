import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { PressLink } from '@/components/press-link';
import { Screen } from '@/components/screen';
import { colors, layout, radius, spacing } from '@/theme';

/** Stands in for a practice app until its recipe exists. */
export function NotReady() {
  return (
    <Screen title="Practice" back>
      <AppText variant="caption">यह practice अभी बन रही है।</AppText>
      <PressLink href="/" dismissTo label="दूसरी practice चुनिए" style={styles.button}>
        <AppText variant="control" style={styles.label}>
          दूसरी practice चुनिए
        </AppText>
      </PressLink>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
