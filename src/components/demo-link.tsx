import { StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';
import { PressLink } from '@/components/press-link';
import { useLanguage } from '@/i18n/language';
import { words } from '@/recipe/pay-home';
import { colors, layout, radius, spacing } from '@/theme';

export function DemoLink() {
  const label = words('1 मिनट का डेमो देखें', '१ मिनिटाचा डेमो पाहा', 'Try the 1-minute demo')[useLanguage() ?? 'en'];
  return (
    <PressLink href="/demo" label={label} style={styles.link}>
      <AppText variant="control" style={styles.label}>{label} →</AppText>
    </PressLink>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: layout.touch, backgroundColor: colors.actionSoft, borderRadius: radius.control,
    paddingHorizontal: spacing.md, justifyContent: 'center', alignItems: 'center' },
  label: { color: colors.action },
});
