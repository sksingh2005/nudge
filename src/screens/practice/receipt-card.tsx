import { SymbolView } from 'expo-symbols';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Pointed } from '@/components/highlight';
import { useStrings } from '@/i18n/language';
import type { Attempt } from '@/recipe/attempt';
import { formatInr, payee, purchaseDetails } from '@/recipe/describe';
import { usePractice } from '@/screens/practice/provider';
import { shop } from '@/recipe/shopping';
import { totalInr, type Session } from '@/session/session';
import { colors, radius, spacing } from '@/theme';

/** The payment that these choices lead to, right or wrong. */
export function ReceiptCard({
  session,
  attempt,
  paid = false,
}: {
  session: Session;
  attempt: Attempt;
  paid?: boolean;
}) {
  const t = useStrings();
  const short = useWindowDimensions().height < 700;
  const { language } = usePractice();
  const { steps } = attempt.recipe;
  const result = steps.find((step) => step.kind === 'receipt');
  if (result?.balanceInr !== undefined) {
    if (!paid) {
      return (
        <View style={styles.card}>
          <AppText variant="control" style={styles.centred}>
            {t.privateBalance}
          </AppText>
        </View>
      );
    }
    return (
      <View style={[styles.balance, short && styles.shortBalance]}>
        <View style={styles.account}>
          <SymbolView
            name={{ ios: 'building.columns', android: 'account_balance', web: 'account_balance' }}
            size={spacing.xl}
            tintColor={colors.muted}
          />
          <AppText variant="control" style={styles.accountName}>
            {t.practiceBank}
          </AppText>
        </View>
        <Pointed at="amount" style={styles.summary}>
          <AppText style={styles.label}>{t.available}</AppText>
          <AppText variant="display" style={styles.amount}>
            {formatInr(result.balanceInr)}
          </AppText>
          <View style={styles.account}>
            <SymbolView
              name={{ ios: 'checkmark.circle', android: 'check_circle', web: 'check_circle' }}
              size={spacing.xl}
              tintColor={colors.action}
            />
            <AppText style={styles.accountName}>{t.noDebit}</AppText>
          </View>
        </Pointed>
        <Pointed at="privacy" style={[styles.privacy, short && styles.shortPrivacy]}>
          <SymbolView name={{ ios: 'lock', android: 'lock', web: 'lock' }} size={spacing.xl} tintColor={colors.muted} />
          <AppText style={styles.reminder}>{t.privateBalance}</AppText>
        </Pointed>
      </View>
    );
  }
  const request = steps.find((step) => step.kind === 'request');
  const declined = request && session.choices[request.field] === 'decline';
  return (
    <Pointed at="details" style={[styles.card, short && styles.compact]}>
      <AppText variant="display" style={styles.amount}>
        {formatInr(declined ? 0 : totalInr(session, attempt))}
      </AppText>
      <AppText style={styles.centred}>{attempt.recipe.id === 'gas' && session.choices.method === 'cod'
        ? shop.cashDue[language].replace('{total}', formatInr(totalInr(session, attempt)))
        : declined ? t.declined : paid ? t.paid : t.willLeave}</AppText>
      <View style={styles.row}>
        <AppText style={styles.label}>{request ? t.from : t.to}</AppText>
        <AppText variant="control" style={styles.value}>
          {request?.from[language] ?? payee(attempt, session.choices, language)}
        </AppText>
      </View>
      {purchaseDetails(attempt, session.choices, language).map(({ id, label, value }) => (
        <View key={id} style={styles.row}>
          <AppText style={styles.label}>{label}</AppText>
          <AppText variant="control" style={styles.value}>{value}</AppText>
        </View>
      ))}
      <AppText variant="small" style={styles.centred}>
        {t.practicePayment}
      </AppText>
    </Pointed>
  );
}

const styles = StyleSheet.create({
  balance: { paddingTop: spacing.md, gap: spacing.xl },
  shortBalance: { paddingTop: 0, gap: spacing.sm },
  account: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  accountName: { flexShrink: 1, textAlign: 'center' },
  summary: { alignItems: 'center', gap: spacing.xs },
  privacy: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  shortPrivacy: { paddingTop: spacing.sm },
  reminder: { flex: 1 },
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
  compact: { gap: 0, paddingVertical: spacing.xs },
  amount: { textAlign: 'center', fontVariant: ['tabular-nums'] },
  centred: { textAlign: 'center' },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderColor: colors.page,
  },
  label: { color: colors.muted },
  value: { flexShrink: 1, textAlign: 'right' },
});
