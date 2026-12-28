import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Pointed } from '@/components/highlight';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import { words } from '@/recipe/pay-home';
import { outcomes } from '@/session/payment';
import { useStrings } from '@/i18n/language';
import { formatInr, payee, purchaseDetails } from '@/recipe/describe';
import { shop } from '@/recipe/shopping';
import type { ConfirmStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { ShopRow } from '@/screens/practice/shop-row';
import { Highlight, StepScreen } from '@/screens/practice/step-screen';
import { totalInr } from '@/session/session';
import { payTheme, layout, radius, spacing } from '@/theme';

/** The last page before the PIN: who gets the money, and how much. */
export function ConfirmScreen({ step }: { step: ConfirmStep }) {
  const t = useStrings();
  const accent = payTheme.link;
  const { attempt, session, caption, language, checkout } = usePractice();
  const { goOn, returnTo } = usePracticeNav();
  const { steps, purchase } = attempt.recipe;
  const recipient = steps.find((each) => each.kind === 'recipient');
  const payeeField = recipient?.field ?? purchase?.payeeField;
  const payeeStep = recipient?.id ?? purchase?.payeeField;
  const details = purchaseDetails(attempt, session.choices, language);
  const shopping = attempt.recipe.id === 'shopping';
  const detail = attempt.recipe.picture === 'food' ? attempt.recipe.appName[language] : shopping || attempt.recipe.id === 'doctor' || attempt.recipe.id === 'gas' ? t.practicePayment
    : purchase ? steps.find(item => item.kind === 'receipt')?.title[language] ?? '' : attempt.recipe.picture === 'train' ? t.trainTicket
    : attempt.recipe.picture === 'bus' ? t.busTicket
    : session.choices.recipient ? t.bankName : t.verified;
  const amount = steps.find((each) => each.kind === 'amount');
  const total = formatInr(totalInr(session, attempt));
  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      footer={
        <Pointed at="done">
          <Button label={t.sendPay.replace('{total}', total)} onPress={() => goOn(step.id)} />
        </Pointed>
      }>
      <Pointed at="details" style={styles.card}>
        <AppText variant="small">{t.to}</AppText>
        <View style={styles.person}>
          <View style={styles.words}>
            <ShopRow
              name={payee(attempt, session.choices, language)}
              detail={detail}
            />
          </View>
          {payeeStep && (
            <Highlight on={caption?.highlight?.field === payeeField}>
              <Press label={`${t.to}, ${t.change}`} onPress={() => returnTo(payeeStep)} style={styles.change}>
                <AppText variant="control" style={[styles.changeLabel, { color: accent }]}>
                  {t.change}
                </AppText>
              </Press>
            </Highlight>
          )}
        </View>
        <AppText variant="small">{attempt.recipe.picture === 'cab' ? 'savaari' : attempt.recipe.id}.{session.choices.recipient ?? session.choices[payeeField ?? ''] ?? 'demo'}@practice</AppText>
        {shopping ? (
          <View style={styles.row}>
            <AppText variant="control" style={styles.words}>
              {details.filter(row => row.id !== 'method').map(row => row.value).join(' · ')}
            </AppText>
            <Press label={`${shop.review[language]}, ${t.change}`} style={styles.change} onPress={() => returnTo('method')}>
              <AppText variant="control" style={{ color: accent }}>{t.change}</AppText>
            </Press>
          </View>
        ) : details.map(({ id, label, value, detail }) => (
          <View key={id} style={styles.row}>
            <View style={styles.words}>
              <AppText variant="small">{label}</AppText>
              <AppText variant="control">{value}</AppText>
              {detail && <AppText variant="small">{detail}</AppText>}
            </View>
            {attempt.recipe.picture !== 'cab' && <Highlight on={caption?.highlight?.field === id}>
              <Press label={`${label}, ${t.change}`} onPress={() => returnTo(id)} style={styles.change}>
                <AppText variant="control" style={[styles.changeLabel, { color: accent }]}>{t.change}</AppText>
              </Press>
            </Highlight>}
          </View>
        ))}
        <View style={styles.row}>
          <View style={styles.words}>
            <AppText variant="small">{t.amount}</AppText>
            <AppText variant="display" style={styles.total}>
              {total}
            </AppText>
          </View>
          {amount && (
            <Highlight on={caption?.highlight?.field === amount.field}>
              <Press label={`${t.amount}, ${t.change}`} onPress={() => returnTo(amount.id)} style={styles.change}>
                <AppText variant="control" style={[styles.changeLabel, { color: accent }]}>
                  {t.change}
                </AppText>
              </Press>
            </Highlight>
          )}
        </View>
        <View style={styles.row}>
          <View style={styles.words}>
            <AppText variant="small">{t.account}</AppText>
            <AppText variant="control">{t.practiceBank} •• {checkout.bank}</AppText>
          </View>
          <Press label={t.change} style={styles.change} onPress={() => checkout.setBank(checkout.bank === '4821' ? '7306' : '4821')}>
            <AppText variant="control" style={{ color: accent }}>{t.change}</AppText>
          </Press>
        </View>
        <View style={styles.row}>
          <View style={styles.words}>
            <AppText variant="small">{words('अभ्यास में', 'सरावात', 'Practice result')[language]}</AppText>
            <Press label={t.change} style={styles.change} onPress={() => checkout.setOutcome(outcomes[(outcomes.indexOf(checkout.outcome) + 1) % outcomes.length])}>
              <AppText variant="control" style={{ color: accent }}>{{
                settled: words('सफल', 'यशस्वी', 'Success'),
                pending: words('जवाब बाकी', 'उत्तर बाकी', 'Pending'),
                failed: words('असफल', 'अयशस्वी', 'Failed'),
                debited: words('पैसे वापस', 'पैसे परत', 'Refund'),
                matching: words('रसीद में देरी', 'पावतीला उशीर', 'Delayed receipt'),
              }[checkout.outcome][language]} · {t.change}</AppText>
            </Press>
          </View>
        </View>
      </Pointed>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: payTheme.card,
  },
  person: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  row: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderColor: payTheme.line,
  },
  words: { flexGrow: 1, flexBasis: 130 },
  total: { fontVariant: ['tabular-nums'] },
  change: {
    minHeight: layout.touch,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.control,
  },
  changeLabel: { textDecorationLine: 'underline' },
});
