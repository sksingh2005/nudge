import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Pointed } from '@/components/highlight';
import { Button } from '@/components/button';
import { useStrings } from '@/i18n/language';
import type { CallerStep, RequestStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { ShopRow } from '@/screens/practice/shop-row';
import { Highlight, StepScreen } from '@/screens/practice/step-screen';
import { colors, radius, spacing } from '@/theme';

/** A scam, shown safely. The first tap on the PIN button is explained, and a second one goes on. */
export function RequestScreen({ step }: { step: RequestStep | CallerStep }) {
  const t = useStrings();
  const { attempt, session, caption, language, dispatch } = usePractice();
  const { goOn, open } = usePracticeNav();
  const { steps } = attempt.recipe;

  function accept() {
    if (session.choices[step.field] === 'accept') return goOn(step.id);
    dispatch({ type: 'choose', field: step.field, value: 'accept' });
    dispatch({ type: 'explain' });
  }

  function decline() {
    dispatch({ type: 'choose', field: step.field, value: 'decline' });
    open(step.kind === 'caller' ? steps[steps.indexOf(step) + 1].id : steps[steps.length - 1].id);
  }

  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      canGoBack={step.kind === 'caller'}
      footer={
        <Pointed at="choices" style={styles.footer}>
          <Button label={step.accept[language]} onPress={accept} />
          <Highlight on={caption?.highlight?.field === step.field}>
            <Pointed at="decline" corner={radius.control}>
              <Button secondary label={step.decline[language]} onPress={decline} />
            </Pointed>
          </Highlight>
        </Pointed>
      }>
      <Pointed at="message" style={styles.card}>
        {step.kind === 'caller' ? (
          <ShopRow unknown name={step.title[language]} detail={t.onCall} />
        ) : (
          <>
            <AppText variant="small">{t.newMessage}</AppText>
            <ShopRow unknown name={step.from[language]} detail={t.from} />
          </>
        )}
        <AppText variant="lead">{step.message[language]}</AppText>
      </Pointed>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.md },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
});
